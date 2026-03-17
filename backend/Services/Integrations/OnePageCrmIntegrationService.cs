using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using BIPulseDashboard.API.Configuration;
using BIPulseDashboard.API.Models.Entities;
using BIPulseDashboard.API.Data;
using BIPulseDashboard.API.Middleware;

namespace BIPulseDashboard.API.Services.Integrations;

public class OnePageCrmIntegrationService : IOnePageCrmIntegrationService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly OnePageCrmSettings _settings;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<OnePageCrmIntegrationService> _logger;

    public OnePageCrmIntegrationService(
        IHttpClientFactory httpClientFactory,
        IOptions<OnePageCrmSettings> settings,
        ApplicationDbContext context,
        ILogger<OnePageCrmIntegrationService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _settings = settings.Value;
        _context = context;
        _logger = logger;
    }

    public async Task<bool> TestConnectionAsync(Integration integration)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);
            var response = await client.GetAsync("bootstrap.json");
            
            if (response.IsSuccessStatusCode)
            {
                integration.Status = "Connected";
                await _context.SaveChangesAsync();
                return true;
            }

            integration.Status = "Error";
            await _context.SaveChangesAsync();
            return false;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error testing OnePage CRM connection");
            integration.Status = "Error";
            await _context.SaveChangesAsync();
            return false;
        }
    }

    public async Task<List<Client>> FetchClientsAsync(Integration integration, DateTime? since = null)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);
            var clients = new List<Client>();
            
            var page = 1;
            var perPage = 100;
            var hasMore = true;

            while (hasMore)
            {
                var url = $"contacts.json?page={page}&per_page={perPage}";
                
                if (since.HasValue)
                {
                    url += $"&modified_since={since.Value:yyyy-MM-ddTHH:mm:ssZ}";
                }

                var response = await client.GetAsync(url);
                
                if (!response.IsSuccessStatusCode)
                {
                    if (response.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
                    {
                        throw new RateLimitException("OnePage CRM rate limit exceeded", 60);
                    }
                    
                    throw new IntegrationException("OnePageCrm", $"Failed to fetch clients: {response.StatusCode}");
                }

                var content = await response.Content.ReadAsStringAsync();
                var onePageResponse = JsonSerializer.Deserialize<OnePageContactsResponse>(content);

                if (onePageResponse?.data == null || onePageResponse.data.Count == 0)
                {
                    hasMore = false;
                    break;
                }

                foreach (var contact in onePageResponse.data)
                {
                    clients.Add(MapOnePageContactToEntity(contact));
                }

                hasMore = onePageResponse.data.Count == perPage;
                page++;
            }

            return clients;
        }
        catch (Exception ex) when (ex is not RateLimitException && ex is not IntegrationException)
        {
            _logger.LogError(ex, "Error fetching clients from OnePage CRM");
            throw new IntegrationException("OnePageCrm", "Failed to fetch clients", ex);
        }
    }

    public async Task<Client?> FetchClientByIdAsync(Integration integration, string externalClientId)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);
            var response = await client.GetAsync($"contacts/{externalClientId}.json");
            
            if (!response.IsSuccessStatusCode) return null;

            var content = await response.Content.ReadAsStringAsync();
            var onePageResponse = JsonSerializer.Deserialize<OnePageContactResponse>(content);

            return onePageResponse?.data == null ? null : MapOnePageContactToEntity(onePageResponse.data);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching client {ClientId} from OnePage CRM", externalClientId);
            return null;
        }
    }

    public async Task<bool> CreateClientAsync(Integration integration, Client client)
    {
        try
        {
            var httpClient = CreateAuthenticatedClient(integration);

            var onePageContact = new
            {
                first_name = client.Name.Split(' ').FirstOrDefault(),
                last_name = client.Name.Split(' ').Skip(1).FirstOrDefault(),
                company_name = client.CompanyName,
                email = client.Email,
                phone = client.Phone,
                status_id = MapStatusToOnePage(client.Status),
                lead_source_id = client.Industry,
                address = new
                {
                    address = client.Address,
                    city = client.City,
                    country = client.Country
                }
            };

            var json = JsonSerializer.Serialize(onePageContact);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await httpClient.PostAsync("contacts.json", content);
            
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating client in OnePage CRM");
            return false;
        }
    }

    public async Task<bool> UpdateClientAsync(Integration integration, Client client)
    {
        try
        {
            var httpClient = CreateAuthenticatedClient(integration);

            var onePageContact = new
            {
                first_name = client.Name.Split(' ').FirstOrDefault(),
                last_name = client.Name.Split(' ').Skip(1).FirstOrDefault(),
                company_name = client.CompanyName,
                email = client.Email,
                phone = client.Phone,
                status_id = MapStatusToOnePage(client.Status)
            };

            var json = JsonSerializer.Serialize(onePageContact);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await httpClient.PutAsync($"contacts/{client.ExternalClientId}.json", content);
            
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating client {ClientId} in OnePage CRM", client.ExternalClientId);
            return false;
        }
    }

    private HttpClient CreateAuthenticatedClient(Integration integration)
    {
        var client = _httpClientFactory.CreateClient("OnePageCrm");
        
        var userId = integration.Configuration != null ? 
            JsonSerializer.Deserialize<Dictionary<string, string>>(integration.Configuration)?.GetValueOrDefault("UserId") : 
            _settings.UserId;
        
        var apiKey = integration.ApiKey ?? _settings.ApiKey;
        
        // OnePage CRM uses timestamp-based authentication
        var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();
        var authString = $"{userId}:{timestamp}";
        var authHash = ComputeSha256Hash($"{authString}:{apiKey}");
        
        client.DefaultRequestHeaders.Add("X-OnePageCRM-UID", userId);
        client.DefaultRequestHeaders.Add("X-OnePageCRM-TS", timestamp);
        client.DefaultRequestHeaders.Add("X-OnePageCRM-Auth", authHash);
        
        return client;
    }

    private string ComputeSha256Hash(string rawData)
    {
        using (SHA256 sha256Hash = SHA256.Create())
        {
            byte[] bytes = sha256Hash.ComputeHash(Encoding.UTF8.GetBytes(rawData));
            StringBuilder builder = new StringBuilder();
            for (int i = 0; i < bytes.Length; i++)
            {
                builder.Append(bytes[i].ToString("x2"));
            }
            return builder.ToString();
        }
    }

    private Client MapOnePageContactToEntity(OnePageContact contact)
    {
        return new Client
        {
            ExternalClientId = contact.id,
            Name = $"{contact.first_name} {contact.last_name}".Trim(),
            CompanyName = contact.company_name,
            Email = contact.email,
            Phone = contact.phone,
            Industry = contact.lead_source_id ?? "Other",
            Status = MapOnePageStatusToInternal(contact.status_id),
            Value = contact.total_value ?? 0,
            LastContactDate = contact.last_contacted_at,
            AccountManagerName = contact.owner?.name,
            Address = contact.address?.address,
            City = contact.address?.city,
            Country = contact.address?.country,
            Notes = contact.background,
            CreatedAt = contact.created_at ?? DateTime.UtcNow,
            UpdatedAt = contact.modified_at,
            LastSyncedAt = DateTime.UtcNow
        };
    }

    private string MapOnePageStatusToInternal(string? statusId)
    {
        return statusId switch
        {
            "lead" => "Prospect",
            "qualified" => "Active",
            "customer" => "Active",
            "lost" => "Churned",
            "inactive" => "Inactive",
            _ => "Prospect"
        };
    }

    private string MapStatusToOnePage(string internalStatus)
    {
        return internalStatus switch
        {
            "Active" => "customer",
            "Prospect" => "lead",
            "Churned" => "lost",
            "Inactive" => "inactive",
            _ => "lead"
        };
    }

    // OnePage CRM API Response Models
    private class OnePageContactsResponse
    {
        public List<OnePageContact>? data { get; set; }
    }

    private class OnePageContactResponse
    {
        public OnePageContact? data { get; set; }
    }

    private class OnePageContact
    {
        public string id { get; set; } = string.Empty;
        public string? first_name { get; set; }
        public string? last_name { get; set; }
        public string? company_name { get; set; }
        public string? email { get; set; }
        public string? phone { get; set; }
        public string? status_id { get; set; }
        public string? lead_source_id { get; set; }
        public decimal? total_value { get; set; }
        public DateTime? last_contacted_at { get; set; }
        public DateTime? created_at { get; set; }
        public DateTime? modified_at { get; set; }
        public string? background { get; set; }
        public OnePageOwner? owner { get; set; }
        public OnePageAddress? address { get; set; }
    }

    private class OnePageOwner
    {
        public string? name { get; set; }
    }

    private class OnePageAddress
    {
        public string? address { get; set; }
        public string? city { get; set; }
        public string? country { get; set; }
    }
}
