namespace BIPulseDashboard.API.Models.Entities;

public class Integration
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // Zoho, Avaza, OnePage, DevOps
    public string Status { get; set; } = "Disconnected"; // Connected, Disconnected, Error
    public string? ApiKey { get; set; }
    public string? ApiEndpoint { get; set; }
    public string? AccessToken { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? TokenExpiresAt { get; set; }
    public DateTime? LastSync { get; set; }
    public int? SyncInterval { get; set; } // in minutes
    public string? Configuration { get; set; } // JSON serialized config
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class SyncHistory
{
    public Guid Id { get; set; }
    public Guid IntegrationId { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string Status { get; set; } = "Running"; // Running, Success, Failed, PartialSuccess
    public int RecordsSynced { get; set; }
    public int RecordsFailed { get; set; }
    public string? ErrorMessage { get; set; }
    public string? ErrorDetails { get; set; } // JSON serialized error details
    
    public Integration? Integration { get; set; }
}
