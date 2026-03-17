using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using BIPulseDashboard.API.Configuration;
using BIPulseDashboard.API.Models.Entities;
using BIPulseDashboard.API.Data;
using BIPulseDashboard.API.Middleware;

namespace BIPulseDashboard.API.Services.Integrations;

public class AvazaIntegrationService : IAvazaIntegrationService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly AvazaSettings _settings;
    private readonly ApplicationDbContext _context;
    private readonly ILogger<AvazaIntegrationService> _logger;

    public AvazaIntegrationService(
        IHttpClientFactory httpClientFactory,
        IOptions<AvazaSettings> settings,
        ApplicationDbContext context,
        ILogger<AvazaIntegrationService> logger)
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
            var response = await client.GetAsync("api/Company");
            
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
            _logger.LogError(ex, "Error testing Avaza connection");
            integration.Status = "Error";
            await _context.SaveChangesAsync();
            return false;
        }
    }

    public async Task<List<Project>> FetchProjectsAsync(Integration integration, DateTime? since = null)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);
            var projects = new List<Project>();
            
            var page = 1;
            var pageSize = 100;
            var hasMore = true;

            while (hasMore)
            {
                var url = $"api/Project?page={page}&pageSize={pageSize}";
                
                if (since.HasValue)
                {
                    url += $"&modifiedAfter={since.Value:yyyy-MM-ddTHH:mm:ssZ}";
                }

                var response = await client.GetAsync(url);
                
                if (!response.IsSuccessStatusCode)
                {
                    if (response.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
                    {
                        throw new RateLimitException("Avaza rate limit exceeded", 60);
                    }
                    
                    throw new IntegrationException("Avaza", $"Failed to fetch projects: {response.StatusCode}");
                }

                var content = await response.Content.ReadAsStringAsync();
                var avazaProjects = JsonSerializer.Deserialize<List<AvazaProject>>(content);

                if (avazaProjects == null || avazaProjects.Count == 0)
                {
                    hasMore = false;
                    break;
                }

                foreach (var avazaProject in avazaProjects)
                {
                    projects.Add(MapAvazaProjectToEntity(avazaProject));
                }

                hasMore = avazaProjects.Count == pageSize;
                page++;
            }

            return projects;
        }
        catch (Exception ex) when (ex is not RateLimitException && ex is not IntegrationException)
        {
            _logger.LogError(ex, "Error fetching projects from Avaza");
            throw new IntegrationException("Avaza", "Failed to fetch projects", ex);
        }
    }

    public async Task<Project?> FetchProjectByIdAsync(Integration integration, string externalProjectId)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);
            var response = await client.GetAsync($"api/Project/{externalProjectId}");
            
            if (!response.IsSuccessStatusCode) return null;

            var content = await response.Content.ReadAsStringAsync();
            var avazaProject = JsonSerializer.Deserialize<AvazaProject>(content);

            return avazaProject == null ? null : MapAvazaProjectToEntity(avazaProject);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching project {ProjectId} from Avaza", externalProjectId);
            return null;
        }
    }

    public async Task<bool> CreateProjectAsync(Integration integration, Project project)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);

            var avazaProject = new
            {
                ProjectName = project.Name,
                Description = project.Description,
                CompanyIDFK = project.ClientId,
                ProjectStatus = MapStatusToAvaza(project.Status),
                Budget = project.Budget,
                StartDate = project.StartDate,
                DueDate = project.Deadline
            };

            var json = JsonSerializer.Serialize(avazaProject);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PostAsync("api/Project", content);
            
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating project in Avaza");
            return false;
        }
    }

    public async Task<bool> UpdateProjectAsync(Integration integration, Project project)
    {
        try
        {
            var client = CreateAuthenticatedClient(integration);

            var avazaProject = new
            {
                ProjectName = project.Name,
                Description = project.Description,
                ProjectStatus = MapStatusToAvaza(project.Status),
                Budget = project.Budget,
                PercentComplete = project.Progress,
                DueDate = project.Deadline
            };

            var json = JsonSerializer.Serialize(avazaProject);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PutAsync($"api/Project/{project.ExternalProjectId}", content);
            
            return response.IsSuccessStatusCode;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating project {ProjectId} in Avaza", project.ExternalProjectId);
            return false;
        }
    }

    private HttpClient CreateAuthenticatedClient(Integration integration)
    {
        var client = _httpClientFactory.CreateClient("Avaza");
        var apiKey = integration.ApiKey ?? _settings.ApiKey;
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        return client;
    }

    private Project MapAvazaProjectToEntity(AvazaProject avazaProject)
    {
        return new Project
        {
            ExternalProjectId = avazaProject.ProjectID.ToString(),
            Name = avazaProject.ProjectName ?? "",
            Description = avazaProject.Description,
            ClientId = avazaProject.CompanyIDFK?.ToString() ?? "",
            ClientName = avazaProject.CompanyName ?? "",
            Status = MapAvazaStatusToInternal(avazaProject.ProjectStatus),
            Progress = avazaProject.PercentComplete ?? 0,
            Budget = avazaProject.Budget ?? 0,
            Spent = avazaProject.TotalCost ?? 0,
            StartDate = avazaProject.StartDate,
            Deadline = avazaProject.DueDate,
            ProjectManagerName = avazaProject.ManagerName,
            CreatedAt = avazaProject.DateCreated ?? DateTime.UtcNow,
            UpdatedAt = avazaProject.DateUpdated,
            LastSyncedAt = DateTime.UtcNow
        };
    }

    private string MapAvazaStatusToInternal(string? avazaStatus)
    {
        return avazaStatus?.ToLower() switch
        {
            "active" => "InProgress",
            "on hold" => "OnHold",
            "completed" => "Completed",
            "cancelled" => "Cancelled",
            _ => "Planning"
        };
    }

    private string MapStatusToAvaza(string internalStatus)
    {
        return internalStatus switch
        {
            "InProgress" => "Active",
            "OnHold" => "On Hold",
            "Completed" => "Completed",
            "Cancelled" => "Cancelled",
            _ => "Active"
        };
    }

    // Avaza API Response Models
    private class AvazaProject
    {
        public int ProjectID { get; set; }
        public string? ProjectName { get; set; }
        public string? Description { get; set; }
        public int? CompanyIDFK { get; set; }
        public string? CompanyName { get; set; }
        public string? ProjectStatus { get; set; }
        public decimal? Budget { get; set; }
        public decimal? TotalCost { get; set; }
        public int? PercentComplete { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? DueDate { get; set; }
        public string? ManagerName { get; set; }
        public DateTime? DateCreated { get; set; }
        public DateTime? DateUpdated { get; set; }
    }
}
