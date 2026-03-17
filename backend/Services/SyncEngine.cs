using Microsoft.EntityFrameworkCore;
using BIPulseDashboard.API.Data;
using BIPulseDashboard.API.Models.Entities;
using BIPulseDashboard.API.Services.Integrations;

namespace BIPulseDashboard.API.Services;

public class SyncEngine : ISyncEngine
{
    private readonly ApplicationDbContext _context;
    private readonly IZohoIntegrationService _zohoService;
    private readonly IAvazaIntegrationService _avazaService;
    private readonly IOnePageCrmIntegrationService _onePageService;
    private readonly IAzureDevOpsIntegrationService _devOpsService;
    private readonly ILogger<SyncEngine> _logger;

    public SyncEngine(
        ApplicationDbContext context,
        IZohoIntegrationService zohoService,
        IAvazaIntegrationService avazaService,
        IOnePageCrmIntegrationService onePageService,
        IAzureDevOpsIntegrationService devOpsService,
        ILogger<SyncEngine> logger)
    {
        _context = context;
        _zohoService = zohoService;
        _avazaService = avazaService;
        _onePageService = onePageService;
        _devOpsService = devOpsService;
        _logger = logger;
    }

    public async Task<SyncResult> SyncZohoTicketsAsync()
    {
        var result = new SyncResult { StartTime = DateTime.UtcNow };

        try
        {
            var integration = await _context.Integrations
                .FirstOrDefaultAsync(i => i.Type == "Zoho" && i.Status == "Connected");

            if (integration == null)
            {
                result.Success = false;
                result.Message = "No connected Zoho integration found";
                result.EndTime = DateTime.UtcNow;
                return result;
            }

            return await SyncZohoTicketsForIntegrationAsync(integration, result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in SyncZohoTicketsAsync");
            result.Success = false;
            result.Message = "Sync failed with exception";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    public async Task<SyncResult> SyncAvazaProjectsAsync()
    {
        var result = new SyncResult { StartTime = DateTime.UtcNow };

        try
        {
            var integration = await _context.Integrations
                .FirstOrDefaultAsync(i => i.Type == "Avaza" && i.Status == "Connected");

            if (integration == null)
            {
                result.Success = false;
                result.Message = "No connected Avaza integration found";
                result.EndTime = DateTime.UtcNow;
                return result;
            }

            return await SyncAvazaProjectsForIntegrationAsync(integration, result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in SyncAvazaProjectsAsync");
            result.Success = false;
            result.Message = "Sync failed with exception";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    public async Task<SyncResult> SyncOnePageClientsAsync()
    {
        var result = new SyncResult { StartTime = DateTime.UtcNow };

        try
        {
            var integration = await _context.Integrations
                .FirstOrDefaultAsync(i => i.Type == "OnePage" && i.Status == "Connected");

            if (integration == null)
            {
                result.Success = false;
                result.Message = "No connected OnePage CRM integration found";
                result.EndTime = DateTime.UtcNow;
                return result;
            }

            return await SyncOnePageClientsForIntegrationAsync(integration, result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in SyncOnePageClientsAsync");
            result.Success = false;
            result.Message = "Sync failed with exception";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    public async Task<SyncResult> SyncAzureDevOpsBuildsAsync()
    {
        var result = new SyncResult { StartTime = DateTime.UtcNow };

        try
        {
            var integration = await _context.Integrations
                .FirstOrDefaultAsync(i => i.Type == "DevOps" && i.Status == "Connected");

            if (integration == null)
            {
                result.Success = false;
                result.Message = "No connected Azure DevOps integration found";
                result.EndTime = DateTime.UtcNow;
                return result;
            }

            return await SyncAzureDevOpsBuildsForIntegrationAsync(integration, result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error in SyncAzureDevOpsBuildsAsync");
            result.Success = false;
            result.Message = "Sync failed with exception";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    public async Task<SyncResult> SyncIntegrationAsync(Guid integrationId, bool forceFullSync = false)
    {
        var result = new SyncResult { StartTime = DateTime.UtcNow };
        var syncHistory = new SyncHistory
        {
            Id = Guid.NewGuid(),
            IntegrationId = integrationId,
            StartedAt = DateTime.UtcNow,
            Status = "Running"
        };

        try
        {
            _context.SyncHistories.Add(syncHistory);
            await _context.SaveChangesAsync();

            var integration = await _context.Integrations.FindAsync(integrationId);
            
            if (integration == null)
            {
                result.Success = false;
                result.Message = "Integration not found";
                result.EndTime = DateTime.UtcNow;
                
                syncHistory.Status = "Failed";
                syncHistory.CompletedAt = DateTime.UtcNow;
                syncHistory.ErrorMessage = "Integration not found";
                await _context.SaveChangesAsync();
                
                return result;
            }

            result = integration.Type switch
            {
                "Zoho" => await SyncZohoTicketsForIntegrationAsync(integration, result, forceFullSync),
                "Avaza" => await SyncAvazaProjectsForIntegrationAsync(integration, result, forceFullSync),
                "OnePage" => await SyncOnePageClientsForIntegrationAsync(integration, result, forceFullSync),
                "DevOps" => await SyncAzureDevOpsBuildsForIntegrationAsync(integration, result, forceFullSync),
                _ => throw new InvalidOperationException($"Unknown integration type: {integration.Type}")
            };

            syncHistory.Status = result.Success ? "Success" : "Failed";
            syncHistory.CompletedAt = DateTime.UtcNow;
            syncHistory.RecordsSynced = result.RecordsSynced;
            syncHistory.RecordsFailed = result.RecordsFailed;
            syncHistory.ErrorMessage = result.Errors.Any() ? string.Join("; ", result.Errors) : null;

            integration.LastSync = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error syncing integration {IntegrationId}", integrationId);
            
            syncHistory.Status = "Failed";
            syncHistory.CompletedAt = DateTime.UtcNow;
            syncHistory.ErrorMessage = ex.Message;
            await _context.SaveChangesAsync();

            result.Success = false;
            result.Message = "Sync failed with exception";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    private async Task<SyncResult> SyncZohoTicketsForIntegrationAsync(
        Integration integration, 
        SyncResult result, 
        bool forceFullSync = false)
    {
        try
        {
            DateTime? since = forceFullSync ? null : integration.LastSync?.AddMinutes(-5);
            
            var tickets = await _zohoService.FetchTicketsAsync(integration, since);

            foreach (var ticket in tickets)
            {
                try
                {
                    var existing = await _context.SupportTickets
                        .FirstOrDefaultAsync(t => t.ExternalTicketId == ticket.ExternalTicketId);

                    if (existing != null)
                    {
                        // Update existing ticket
                        existing.Title = ticket.Title;
                        existing.Description = ticket.Description;
                        existing.Status = ticket.Status;
                        existing.Priority = ticket.Priority;
                        existing.AssigneeName = ticket.AssigneeName;
                        existing.CustomerName = ticket.CustomerName;
                        existing.CustomerEmail = ticket.CustomerEmail;
                        existing.ResponseTime = ticket.ResponseTime;
                        existing.Category = ticket.Category;
                        existing.SubCategory = ticket.SubCategory;
                        existing.UpdatedAt = ticket.UpdatedAt;
                        existing.LastSyncedAt = DateTime.UtcNow;
                    }
                    else
                    {
                        // Create new ticket
                        ticket.Id = Guid.NewGuid();
                        _context.SupportTickets.Add(ticket);
                    }

                    result.RecordsSynced++;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error syncing ticket {TicketId}", ticket.ExternalTicketId);
                    result.RecordsFailed++;
                    result.Errors.Add($"Ticket {ticket.ExternalTicketId}: {ex.Message}");
                }
            }

            await _context.SaveChangesAsync();

            result.Success = true;
            result.Message = $"Synced {result.RecordsSynced} tickets successfully";
            result.EndTime = DateTime.UtcNow;
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error syncing Zoho tickets");
            result.Success = false;
            result.Message = "Failed to sync Zoho tickets";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    private async Task<SyncResult> SyncAvazaProjectsForIntegrationAsync(
        Integration integration, 
        SyncResult result, 
        bool forceFullSync = false)
    {
        try
        {
            DateTime? since = forceFullSync ? null : integration.LastSync?.AddMinutes(-5);
            
            var projects = await _avazaService.FetchProjectsAsync(integration, since);

            foreach (var project in projects)
            {
                try
                {
                    var existing = await _context.Projects
                        .FirstOrDefaultAsync(p => p.ExternalProjectId == project.ExternalProjectId);

                    if (existing != null)
                    {
                        // Update existing project
                        existing.Name = project.Name;
                        existing.Description = project.Description;
                        existing.ClientName = project.ClientName;
                        existing.Status = project.Status;
                        existing.Progress = project.Progress;
                        existing.Budget = project.Budget;
                        existing.Spent = project.Spent;
                        existing.StartDate = project.StartDate;
                        existing.Deadline = project.Deadline;
                        existing.ProjectManagerName = project.ProjectManagerName;
                        existing.UpdatedAt = project.UpdatedAt;
                        existing.LastSyncedAt = DateTime.UtcNow;
                    }
                    else
                    {
                        // Create new project
                        project.Id = Guid.NewGuid();
                        _context.Projects.Add(project);
                    }

                    result.RecordsSynced++;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error syncing project {ProjectId}", project.ExternalProjectId);
                    result.RecordsFailed++;
                    result.Errors.Add($"Project {project.ExternalProjectId}: {ex.Message}");
                }
            }

            await _context.SaveChangesAsync();

            result.Success = true;
            result.Message = $"Synced {result.RecordsSynced} projects successfully";
            result.EndTime = DateTime.UtcNow;
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error syncing Avaza projects");
            result.Success = false;
            result.Message = "Failed to sync Avaza projects";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    private async Task<SyncResult> SyncOnePageClientsForIntegrationAsync(
        Integration integration, 
        SyncResult result, 
        bool forceFullSync = false)
    {
        try
        {
            DateTime? since = forceFullSync ? null : integration.LastSync?.AddHours(-1);
            
            var clients = await _onePageService.FetchClientsAsync(integration, since);

            foreach (var client in clients)
            {
                try
                {
                    var existing = await _context.Clients
                        .FirstOrDefaultAsync(c => c.ExternalClientId == client.ExternalClientId);

                    if (existing != null)
                    {
                        // Update existing client
                        existing.Name = client.Name;
                        existing.CompanyName = client.CompanyName;
                        existing.Email = client.Email;
                        existing.Phone = client.Phone;
                        existing.Industry = client.Industry;
                        existing.Status = client.Status;
                        existing.Value = client.Value;
                        existing.Satisfaction = client.Satisfaction;
                        existing.LastContactDate = client.LastContactDate;
                        existing.AccountManagerName = client.AccountManagerName;
                        existing.Address = client.Address;
                        existing.City = client.City;
                        existing.Country = client.Country;
                        existing.Notes = client.Notes;
                        existing.UpdatedAt = client.UpdatedAt;
                        existing.LastSyncedAt = DateTime.UtcNow;
                    }
                    else
                    {
                        // Create new client
                        client.Id = Guid.NewGuid();
                        _context.Clients.Add(client);
                    }

                    result.RecordsSynced++;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error syncing client {ClientId}", client.ExternalClientId);
                    result.RecordsFailed++;
                    result.Errors.Add($"Client {client.ExternalClientId}: {ex.Message}");
                }
            }

            await _context.SaveChangesAsync();

            result.Success = true;
            result.Message = $"Synced {result.RecordsSynced} clients successfully";
            result.EndTime = DateTime.UtcNow;
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error syncing OnePage clients");
            result.Success = false;
            result.Message = "Failed to sync OnePage clients";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }

    private async Task<SyncResult> SyncAzureDevOpsBuildsForIntegrationAsync(
        Integration integration, 
        SyncResult result, 
        bool forceFullSync = false)
    {
        try
        {
            DateTime? since = forceFullSync ? null : integration.LastSync?.AddMinutes(-15);
            
            var builds = await _devOpsService.FetchBuildsAsync(integration, since);

            foreach (var build in builds)
            {
                try
                {
                    var existing = await _context.Builds
                        .FirstOrDefaultAsync(b => b.ExternalBuildId == build.ExternalBuildId);

                    if (existing != null)
                    {
                        // Update existing build
                        existing.BuildNumber = build.BuildNumber;
                        existing.Status = build.Status;
                        existing.Branch = build.Branch;
                        existing.Commit = build.Commit;
                        existing.AuthorName = build.AuthorName;
                        existing.AuthorEmail = build.AuthorEmail;
                        existing.Duration = build.Duration;
                        existing.QueueTime = build.QueueTime;
                        existing.StartTime = build.StartTime;
                        existing.FinishTime = build.FinishTime;
                        existing.BuildDefinitionName = build.BuildDefinitionName;
                        existing.Repository = build.Repository;
                        existing.LastSyncedAt = DateTime.UtcNow;
                    }
                    else
                    {
                        // Create new build
                        build.Id = Guid.NewGuid();
                        _context.Builds.Add(build);
                    }

                    result.RecordsSynced++;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error syncing build {BuildId}", build.ExternalBuildId);
                    result.RecordsFailed++;
                    result.Errors.Add($"Build {build.ExternalBuildId}: {ex.Message}");
                }
            }

            await _context.SaveChangesAsync();

            result.Success = true;
            result.Message = $"Synced {result.RecordsSynced} builds successfully";
            result.EndTime = DateTime.UtcNow;
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error syncing Azure DevOps builds");
            result.Success = false;
            result.Message = "Failed to sync Azure DevOps builds";
            result.Errors.Add(ex.Message);
            result.EndTime = DateTime.UtcNow;
            return result;
        }
    }
}
