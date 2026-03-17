using BIPulseDashboard.API.Models.Entities;

namespace BIPulseDashboard.API.Services.Integrations;

public interface IAzureDevOpsIntegrationService
{
    Task<bool> TestConnectionAsync(Integration integration);
    Task<List<Build>> FetchBuildsAsync(Integration integration, DateTime? since = null);
    Task<Build?> FetchBuildByIdAsync(Integration integration, string externalBuildId);
}
