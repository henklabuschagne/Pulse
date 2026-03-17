namespace BIPulseDashboard.API.Models.Entities;

public class Meeting
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string MeetingType { get; set; } = string.Empty; // Team Standup, Client Meeting, etc.
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public string Status { get; set; } = "Scheduled"; // Scheduled, InProgress, Completed, Cancelled
    public string? TeamId { get; set; }
    public string? Participants { get; set; } // JSON serialized array
    public string? Location { get; set; }
    public string? MeetingLink { get; set; }
    public string? Agenda { get; set; }
    public string? Summary { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class Note
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? Category { get; set; }
    public string? TeamId { get; set; }
    public Guid? MeetingId { get; set; }
    public string? Tags { get; set; } // JSON serialized array
    public bool IsPinned { get; set; }
    public bool IsAiEnhanced { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    public Meeting? Meeting { get; set; }
}

public class Task
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Status { get; set; } = "Todo"; // Todo, InProgress, Completed, Cancelled
    public string Priority { get; set; } = "Medium"; // Low, Medium, High, Critical
    public string? TeamId { get; set; }
    public Guid? MeetingId { get; set; }
    public string? AssignedTo { get; set; }
    public DateTime? DueDate { get; set; }
    public string? Tags { get; set; } // JSON serialized array
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    
    public Meeting? Meeting { get; set; }
}

public class ActionPoint
{
    public Guid Id { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending"; // Pending, InProgress, Completed
    public string Priority { get; set; } = "Medium"; // Low, Medium, High
    public Guid? MeetingId { get; set; }
    public Guid? NoteId { get; set; }
    public string? AssignedTo { get; set; }
    public DateTime? DueDate { get; set; }
    public Guid? ConvertedToTaskId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    public Meeting? Meeting { get; set; }
    public Note? Note { get; set; }
}
