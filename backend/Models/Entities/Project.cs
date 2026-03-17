namespace BIPulseDashboard.API.Models.Entities;

public class Project
{
    public Guid Id { get; set; }
    public string ExternalProjectId { get; set; } = string.Empty; // Avaza Project ID
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string ClientId { get; set; } = string.Empty;
    public string ClientName { get; set; } = string.Empty;
    public string Status { get; set; } = "Planning"; // Planning, InProgress, OnHold, Completed, Cancelled
    public int Progress { get; set; } // 0-100
    public decimal Budget { get; set; }
    public decimal Spent { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? Deadline { get; set; }
    public string? ProjectManagerId { get; set; }
    public string? ProjectManagerName { get; set; }
    public string? TeamMembers { get; set; } // JSON serialized array
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? LastSyncedAt { get; set; }
}
