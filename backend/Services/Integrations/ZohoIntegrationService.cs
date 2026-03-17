using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using BIPulseDashboard.API.Configuration;
using BIPulseDashboard.API.Models.Entities;
using BIPulseDashboard.API.Data;
using BIPulseDashboard.API.Middleware;
using Microsoft.EntityFrameworkCore;

namespace BIPulseDashboard.API.Services.Integrations;

public class ZohoIntegrationService : IZohoIntegrationService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ZohoSettings _settings;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<ZohoIntegrationService> _logger;

    public ZohoIntegrationService(
        IHttpClientFactory httpClientFactory,
        IOptions<ZohoSettings> settings,
        ApplicationDbContext context,
        ILogger<ZohoIntegrationService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _settings = settings.Value;
        _context = context;
        _logger = logger;
    }

    public async Task<string> GetAuthorizationUrlAsync(Guid integrationId)
    {
        var queryParams = new Dictionary<string, string>
        {
            { "client_id", _settings.ClientId },
            { "redirect_uri", _settings.RedirectUri },
            { "scope", _settings.Scope },
            { "response_type", "code" },
            { "access_type", "offline" },
            { "state", integrationId.ToString() }
        };

        var queryString = string.Join("&", queryParams.Select(kvp => $"{kvp.Key}={Uri.EscapeDataString(kvp.Value)}"));
        return $"{_settings.AuthUrl}?{queryString}";
    }

    public async Task<bool> HandleOAuthCallbackAsync(Guid integrationId, string code)
    {
        try
        {
            var integration = await _context.Integrations.FindAsync(integrationId);
            if (integration == null) return false;

            var client = _httpClientFactory.CreateClient();
            
            var requestBody = new Dictionary<string, string>
            {
                { "code", code },
                { "client_id", _settings.ClientId },
                { "client_secret", _settings.ClientSecret },
                { "redirect_uri", _settings.RedirectUri },
                { "grant_type", "authorization_code" }
            };

            var response = await client.PostAsync(_settings.TokenUrl, new FormUrlEncodedContent(requestBody));
            
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("Failed to exchange code for token: {StatusCode}", response.StatusCode);
                return false;
            }

            var content = await response.Content.ReadAsStringAsync();
            var tokenResponse = JsonSerializer.Deserialize<ZohoTokenResponse>(content);

            if (tokenResponse == null) return false;

            integration.AccessToken = tokenResponse.access_token;
            integration.RefreshToken = tokenResponse.refresh_token;
            integration.TokenExpiresAt = DateTime.UtcNow.AddSeconds(tokenResponse.expires_in);
            integration.Status = "Connected";
            integration.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error handling OAuth callback for integration {IntegrationId}", integrationId);
            return false;
        }
    }

    public async Task<bool> RefreshAccessTokenAsync(Integration integration)
    {
        try
        {
            if (string.IsNullOrEmpty(integration.RefreshToken))
            {
                _logger.LogWarning("No refresh token available for integration {IntegrationId}", integration.Id);
                return false;
            }

            var client = _httpClientFactory.CreateClient();
            
            var requestBody = new Dictionary<string, string>
            {
                { "refresh_token", integration.RefreshToken },
                { "client_id", _settings.ClientId },
                { "client_secret", _settings.ClientSecret },
                { "grant_type", "refresh_token" }
            };

            var response = await client.PostAsync(_settings.TokenUrl, new FormUrlEncodedContent(requestBody));
            
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("Failed to refresh token: {StatusCode}", response.StatusCode);
                integration.Status = "Error";
                await _context.SaveChangesAsync();
                return false;
            }

            var content = await response.Content.ReadAsStringAsync();
            var tokenResponse = JsonSerializer.Deserialize<ZohoTokenResponse>(content);

            if (tokenResponse == null) return false;

            integration.AccessToken = tokenResponse.access_token;
            integration.TokenExpiresAt = DateTime.UtcNow.AddSeconds(tokenResponse.expires_in);
            integration.Status = "Connected";
            integration.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error refreshing token for integration {IntegrationId}", integration.Id);
            return false;
        }
    }

    public async Task<bool> TestConnectionAsync(Integration integration)
    {
        try
        {
            await EnsureValidTokenAsync(integration);

            var client = _httpClientFactory.CreateClient("Zoho");
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Zoho-oauthtoken", integration.AccessToken);

            var response = await client.GetAsync($"desk/api/v1/organizations");
            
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
            _logger.LogError(ex, "Error testing connection for integration {IntegrationId}", integration.Id);
            integration.Status = "Error";
            await _context.SaveChangesAsync();
            return false;
        }
    }

    public async Task<List<SupportTicket>> FetchTicketsAsync(Integration integration, DateTime? since = null)
    {
        try
        {
            await EnsureValidTokenAsync(integration);

            var client = _httpClientFactory.CreateClient("Zoho");
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Zoho-oauthtoken", integration.AccessToken);

            var tickets = new List<SupportTicket>();
            var from = 0;
            var limit = 100;
            var hasMore = true;

            while (hasMore)
            {
                var url = $"desk/api/v1/tickets?from={from}&limit={limit}";
                
                if (since.HasValue)
                {
                    url += $"&modifiedTime={since.Value:yyyy-MM-ddTHH:mm:ssZ}";
                }

                var response = await client.GetAsync(url);
                
                if (!response.IsSuccessStatusCode)
                {
                    if (response.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
                    {
                        var retryAfter = response.Headers.RetryAfter?.Delta?.TotalSeconds ?? 60;
                        throw new RateLimitException("Zoho rate limit exceeded", (int)retryAfter);
                    }
                    
                    throw new IntegrationException("Zoho", $"Failed to fetch tickets: {response.StatusCode}");
                }

                var content = await response.Content.ReadAsStringAsync();
                var zohoResponse = JsonSerializer.Deserialize<ZohoTicketsResponse>(content);

                if (zohoResponse?.data == null || zohoResponse.data.Count == 0)
                {
                    hasMore = false;
                    break;
                }

                foreach (var zohoTicket in zohoResponse.data)
                {
                    tickets.Add(MapZohoTicketToEntity(zohoTicket));
                }

                from += limit;
                hasMore = zohoResponse.data.Count == limit;
            }

            return tickets;
        }
        catch (Exception ex) when (ex is not RateLimitException && ex is not IntegrationException)
        {
            _logger.LogError(ex, "Error fetching tickets from Zoho");
            throw new IntegrationException("Zoho", "Failed to fetch tickets", ex);
        }
    }

    public async Task<SupportTicket?> FetchTicketByIdAsync(Integration integration, string externalTicketId)
    {
        try
        {
            await EnsureValidTokenAsync(integration);

            var client = _httpClientFactory.CreateClient("Zoho");
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Zoho-oauthtoken", integration.AccessToken);

            var response = await client.GetAsync($"desk/api/v1/tickets/{externalTicketId}");
            
            if (!response.IsSuccessStatusCode) return null;

            var content = await response.Content.ReadAsStringAsync();
            var zohoTicket = JsonSerializer.Deserialize<ZohoTicket>(content);

            return zohoTicket == null ? null : MapZohoTicketToEntity(zohoTicket);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching ticket {TicketId} from Zoho", externalTicketId);
            return null;
        }
    }

    public async Task<bool> CreateTicketAsync(Integration integration, SupportTicket ticket)
    {
        try
        {
            await EnsureValidTokenAsync(integration);

            var client = _httpClientFactory.CreateClient("Zoho");
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Zoho-oauthtoken", integration.AccessToken);

            var zohoTicket = new
            {
                subject = ticket.Title,
                description = ticket.Description,
                status = ticket.Status,
                priority = ticket.Priority,
                email = ticket.CustomerEmail,
                contactId = ticket.CustomerName
            };

            var json = JsonSerializer.Serialize(zohoTicket);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PostAsync("desk/api/v1/tickets", content);
            
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating ticket in Zoho");
            return false;
        }
    }

    public async Task<bool> UpdateTicketAsync(Integration integration, SupportTicket ticket)
    {
        try
        {
            await EnsureValidTokenAsync(integration);

            var client = _httpClientFactory.CreateClient("Zoho");
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Zoho-oauthtoken", integration.AccessToken);

            var zohoTicket = new
            {
                subject = ticket.Title,
                description = ticket.Description,
                status = ticket.Status,
                priority = ticket.Priority
            };

            var json = JsonSerializer.Serialize(zohoTicket);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PatchAsync($"desk/api/v1/tickets/{ticket.ExternalTicketId}", content);
            
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating ticket {TicketId} in Zoho", ticket.ExternalTicketId);
            return false;
        }
    }

    private async Task EnsureValidTokenAsync(Integration integration)
    {
        if (integration.TokenExpiresAt.HasValue && integration.TokenExpiresAt.Value <= DateTime.UtcNow.AddMinutes(5))
        {
            await RefreshAccessTokenAsync(integration);
        }
    }

    private SupportTicket MapZohoTicketToEntity(ZohoTicket zohoTicket)
    {
        return new SupportTicket
        {
            ExternalTicketId = zohoTicket.id,
            Title = zohoTicket.subject ?? "",
            Description = zohoTicket.description,
            Status = MapZohoStatus(zohoTicket.status),
            Priority = zohoTicket.priority ?? "Medium",
            AssigneeName = zohoTicket.assignee?.name,
            CustomerName = zohoTicket.contact?.name,
            CustomerEmail = zohoTicket.contact?.email,
            Category = zohoTicket.category,
            SubCategory = zohoTicket.subCategory,
            CreatedAt = zohoTicket.createdTime,
            UpdatedAt = zohoTicket.modifiedTime,
            LastSyncedAt = DateTime.UtcNow
        };
    }

    private string MapZohoStatus(string? zohoStatus)
    {
        return zohoStatus?.ToLower() switch
        {
            "open" => "Open",
            "in progress" => "InProgress",
            "on hold" => "InProgress",
            "escalated" => "InProgress",
            "resolved" => "Resolved",
            "closed" => "Closed",
            _ => "Open"
        };
    }

    // Zoho API Response Models
    private class ZohoTokenResponse
    {
        public string access_token { get; set; } = string.Empty;
        public string? refresh_token { get; set; }
        public int expires_in { get; set; }
        public string token_type { get; set; } = string.Empty;
    }

    private class ZohoTicketsResponse
    {
        public List<ZohoTicket>? data { get; set; }
    }

    private class ZohoTicket
    {
        public string id { get; set; } = string.Empty;
        public string? subject { get; set; }
        public string? description { get; set; }
        public string? status { get; set; }
        public string? priority { get; set; }
        public string? category { get; set; }
        public string? subCategory { get; set; }
        public ZohoContact? contact { get; set; }
        public ZohoAssignee? assignee { get; set; }
        public DateTime createdTime { get; set; }
        public DateTime modifiedTime { get; set; }
    }

    private class ZohoContact
    {
        public string? name { get; set; }
        public string? email { get; set; }
    }

    private class ZohoAssignee
    {
        public string? name { get; set; }
    }
}
