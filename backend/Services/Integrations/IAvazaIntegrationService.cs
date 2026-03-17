using BIPulseDashboard.API.Models.Entities;

namespace BIPulseDashboard.API.Services.Integrations;

public interface IAvazaIntegrationService
{
    Task<bool> TestConnectionAsync(Integration integration);
    Task<List<Project>> FetchProjectsAsync(Integration integration, DateTime? since = null);
    Task<Project?> FetchProjectByIdAsync(Integration integration, string externalProjectId);
    Task<bool> CreateProjectAsync(Integration integration, Project project);
    Task<bool> UpdateProjectAsync(Integration integration, Project project);
}
