namespace BIPulseDashboard.API.Models.Entities;

public class Build
{
    public Guid Id { get; set; }
    public string ExternalBuildId { get; set; } = string.Empty; // Azure DevOps Build ID
    public int BuildNumber { get; set; }
    public string Status { get; set; } = "InProgress"; // Success, Failed, InProgress, Cancelled
    public string Branch { get; set; } = string.Empty;
    public string? Commit { get; set; }
    public string? AuthorId { get; set; }
    public string? AuthorName { get; set; }
    public string? AuthorEmail { get; set; }
    public int Duration { get; set; } // in seconds
    public int? QueueTime { get; set; } // in seconds
    public DateTime? StartTime { get; set; }
    public DateTime? FinishTime { get; set; }
    public string? BuildDefinitionId { get; set; }
    public string? BuildDefinitionName { get; set; }
    public string? Repository { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? LastSyncedAt { get; set; }
}
