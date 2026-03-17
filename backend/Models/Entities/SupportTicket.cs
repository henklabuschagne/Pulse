namespace BIPulseDashboard.API.Models.Entities;

public class SupportTicket
{
    public Guid Id { get; set; }
    public string ExternalTicketId { get; set; } = string.Empty; // Zoho Ticket ID
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Status { get; set; } = "Open"; // Open, InProgress, Resolved, Closed
    public string Priority { get; set; } = "Medium"; // Low, Medium, High, Critical
    public string? AssigneeId { get; set; }
    public string? AssigneeName { get; set; }
    public string? CustomerName { get; set; }
    public string? CustomerEmail { get; set; }
    public int? ResponseTime { get; set; } // in minutes
    public int? ResolutionTime { get; set; } // in minutes
    public string? Category { get; set; }
    public string? SubCategory { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
    public DateTime? LastSyncedAt { get; set; }
}
