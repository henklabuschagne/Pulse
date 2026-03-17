using BIPulseDashboard.API.Models.Entities;

namespace BIPulseDashboard.API.Services.Integrations;

public interface IOnePageCrmIntegrationService
{
    Task<bool> TestConnectionAsync(Integration integration);
    Task<List<Client>> FetchClientsAsync(Integration integration, DateTime? since = null);
    Task<Client?> FetchClientByIdAsync(Integration integration, string externalClientId);
    Task<bool> CreateClientAsync(Integration integration, Client client);
    Task<bool> UpdateClientAsync(Integration integration, Client client);
}
