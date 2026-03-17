using BIPulseDashboard.API.Models.Entities;

namespace BIPulseDashboard.API.Services.Integrations;

public interface IZohoIntegrationService
{
    Task<string> GetAuthorizationUrlAsync(Guid integrationId);
    Task<bool> HandleOAuthCallbackAsync(Guid integrationId, string code);
    Task<bool> RefreshAccessTokenAsync(Integration integration);
    Task<bool> TestConnectionAsync(Integration integration);
    Task<List<SupportTicket>> FetchTicketsAsync(Integration integration, DateTime? since = null);
    Task<SupportTicket?> FetchTicketByIdAsync(Integration integration, string externalTicketId);
    Task<bool> CreateTicketAsync(Integration integration, SupportTicket ticket);
    Task<bool> UpdateTicketAsync(Integration integration, SupportTicket ticket);
}
