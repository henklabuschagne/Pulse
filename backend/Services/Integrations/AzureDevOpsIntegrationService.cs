using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using BIPulseDashboard.API.Configuration;
using BIPulseDashboard.API.Models.Entities;
using BIPulseDashboard.API.Data;
using BIPulseDashboard.API.Middleware;

namespace BIPulseDashboard.API.Services.Integrations;

public class AzureDevOpsIntegrationService : IAzureDevOpsIntegrationService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly AzureDevOpsSettings _settings;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<AzureDevOpsIntegrationService> _logger;

    public AzureDevOpsIntegrationService(
        IHttpClientFactory httpClientFactory,
        IOptions<AzureDevOpsSettings> settings,
        ApplicationDbContext context,
        ILogger<AzureDevOpsIntegrationService> logger)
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
            var organization = GetOrganization(integration);
            var response = await client.GetAsync($"{organization}/_apis/projects?api-version={_settings.ApiVersion}");
            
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
            _logger.LogError(ex, "Error testing Azure DevOps connection");
            integration.Status = "Error";
            await _context.SaveChangesAsync();
            return false;
        }
    }

    public async Task<List<Build>> FetchBuildsAsync(Integration integration, DateTime? since = null)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);
            var organization = GetOrganization(integration);
            var project = GetProject(integration);
            
            var builds = new List<Build>();
            var top = 100;
            var continuationToken = "";

            do
            {
                var url = $"{organization}/{project}/_apis/build/builds?api-version={_settings.ApiVersion}&$top={top}";
                
                if (since.HasValue)
                {
                    url += $"&minTime={since.Value:yyyy-MM-ddTHH:mm:ssZ}";
                }

                if (!string.IsNullOrEmpty(continuationToken))
                {
                    url += $"&continuationToken={continuationToken}";
                }

                var response = await client.GetAsync(url);
                
                if (!response.IsSuccessStatusCode)
                {
                    if (response.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
                    {
                        throw new RateLimitException("Azure DevOps rate limit exceeded", 60);
                    }
                    
                    throw new IntegrationException("AzureDevOps", $"Failed to fetch builds: {response.StatusCode}");
                }

                var content = await response.Content.ReadAsStringAsync();
                var devOpsResponse = JsonSerializer.Deserialize<AzureDevOpsBuildsResponse>(content);

                if (devOpsResponse?.value == null || devOpsResponse.value.Count == 0)
                {
                    break;
                }

                foreach (var devOpsBuild in devOpsResponse.value)
                {
                    builds.Add(MapAzureDevOpsBuildToEntity(devOpsBuild));
                }

                // Check for continuation token in response headers
                if (response.Headers.TryGetValues("x-ms-continuationtoken", out var tokens))
                {
                    continuationToken = tokens.FirstOrDefault() ?? "";
                }
                else
                {
                    continuationToken = "";
                }

            } while (!string.IsNullOrEmpty(continuationToken));

            return builds;
        }
        catch (Exception ex) when (ex is not RateLimitException && ex is not IntegrationException)
        {
            _logger.LogError(ex, "Error fetching builds from Azure DevOps");
            throw new IntegrationException("AzureDevOps", "Failed to fetch builds", ex);
        }
    }

    public async Task<Build?> FetchBuildByIdAsync(Integration integration, string externalBuildId)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);
            var organization = GetOrganization(integration);
            var project = GetProject(integration);
            
            var response = await client.GetAsync(
                $"{organization}/{project}/_apis/build/builds/{externalBuildId}?api-version={_settings.ApiVersion}");
            
            if (!response.IsSuccessStatusCode) return null;

            var content = await response.Content.ReadAsStringAsync();
            var devOpsBuild = JsonSerializer.Deserialize<AzureDevOpsBuild>(content);

            return devOpsBuild == null ? null : MapAzureDevOpsBuildToEntity(devOpsBuild);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching build {BuildId} from Azure DevOps", externalBuildId);
            return null;
        }
    }

    private HttpClient CreateAuthenticatedClient(Integration integration)
    {
        var client = _httpClientFactory.CreateClient("AzureDevOps");
        client.BaseAddress = new Uri(_settings.ApiBaseUrl);
        
        var pat = integration.ApiKey ?? _settings.PersonalAccessToken;
        var credentials = Convert.ToBase64String(Encoding.ASCII.GetBytes($":{pat}"));
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", credentials);
        
        return client;
    }

    private string GetOrganization(Integration integration)
    {
        if (integration.Configuration != null)
        {
            var config = JsonSerializer.Deserialize<Dictionary<string, string>>(integration.Configuration);
            if (config?.ContainsKey("Organization") == true)
            {
                return config["Organization"];
            }
        }
        return _settings.Organization;
    }

    private string GetProject(Integration integration)
    {
        if (integration.Configuration != null)
        {
            var config = JsonSerializer.Deserialize<Dictionary<string, string>>(integration.Configuration);
            if (config?.ContainsKey("Project") == true)
            {
                return config["Project"];
            }
        }
        return _settings.Project;
    }

    private Build MapAzureDevOpsBuildToEntity(AzureDevOpsBuild devOpsBuild)
    {
        var duration = 0;
        if (devOpsBuild.startTime.HasValue && devOpsBuild.finishTime.HasValue)
        {
            duration = (int)(devOpsBuild.finishTime.Value - devOpsBuild.startTime.Value).TotalSeconds;
        }

        var queueTime = 0;
        if (devOpsBuild.queueTime.HasValue && devOpsBuild.startTime.HasValue)
        {
            queueTime = (int)(devOpsBuild.startTime.Value - devOpsBuild.queueTime.Value).TotalSeconds;
        }

        return new Build
        {
            ExternalBuildId = devOpsBuild.id.ToString(),
            BuildNumber = int.TryParse(devOpsBuild.buildNumber, out var buildNum) ? buildNum : 0,
            Status = MapAzureDevOpsStatus(devOpsBuild.status, devOpsBuild.result),
            Branch = devOpsBuild.sourceBranch ?? "",
            Commit = devOpsBuild.sourceVersion,
            AuthorName = devOpsBuild.requestedFor?.displayName,
            AuthorEmail = devOpsBuild.requestedFor?.uniqueName,
            Duration = duration,
            QueueTime = queueTime,
            StartTime = devOpsBuild.startTime,
            FinishTime = devOpsBuild.finishTime,
            BuildDefinitionId = devOpsBuild.definition?.id.ToString(),
            BuildDefinitionName = devOpsBuild.definition?.name,
            Repository = devOpsBuild.repository?.name,
            CreatedAt = devOpsBuild.queueTime ?? DateTime.UtcNow,
            LastSyncedAt = DateTime.UtcNow
        };
    }

    private string MapAzureDevOpsStatus(string? status, string? result)
    {
        if (status == "completed")
        {
            return result?.ToLower() switch
            {
                "succeeded" => "Success",
                "partiallysucceeded" => "Success",
                "failed" => "Failed",
                "canceled" => "Cancelled",
                _ => "Failed"
            };
        }

        return status?.ToLower() switch
        {
            "inprogress" => "InProgress",
            "notstarted" => "InProgress",
            _ => "InProgress"
        };
    }

    // Azure DevOps API Response Models
    private class AzureDevOpsBuildsResponse
    {
        public List<AzureDevOpsBuild>? value { get; set; }
    }

    private class AzureDevOpsBuild
    {
        public int id { get; set; }
        public string? buildNumber { get; set; }
        public string? status { get; set; }
        public string? result { get; set; }
        public DateTime? queueTime { get; set; }
        public DateTime? startTime { get; set; }
        public DateTime? finishTime { get; set; }
        public string? sourceBranch { get; set; }
        public string? sourceVersion { get; set; }
        public AzureDevOpsIdentity? requestedFor { get; set; }
        public AzureDevOpsBuildDefinition? definition { get; set; }
        public AzureDevOpsRepository? repository { get; set; }
    }

    private class AzureDevOpsIdentity
    {
        public string? displayName { get; set; }
        public string? uniqueName { get; set; }
    }

    private class AzureDevOpsBuildDefinition
    {
        public int id { get; set; }
        public string? name { get; set; }
    }

    private class AzureDevOpsRepository
    {
        public string? name { get; set; }
    }
}
