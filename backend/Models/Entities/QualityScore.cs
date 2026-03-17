namespace BIPulseDashboard.API.Models.Entities;

public class QualityScore
{
    public Guid Id { get; set; }
    public string Category { get; set; } = string.Empty;
    public int Score { get; set; } // 0-100
    public int Target { get; set; } // 0-100
    public int Issues { get; set; }
    public int? CriticalIssues { get; set; }
    public string Trend { get; set; } = "Stable"; // Improving, Stable, Declining
    public int? OverallScore { get; set; }
    public int? TestCoverage { get; set; }
    public int? CodeQuality { get; set; }
    public int? PerformanceScore { get; set; }
    public int? SecurityScore { get; set; }
    public int? BugDensity { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class QualityRecommendation
{
    public Guid Id { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Severity { get; set; } = "Medium"; // Low, Medium, High, Critical
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ProjectName { get; set; }
    public string? AssignedTo { get; set; }
    public string? ActionItems { get; set; } // JSON serialized array
    public int EstimatedImpact { get; set; } // 0-100
    public int Priority { get; set; }
    public string Status { get; set; } = "Open"; // Open, InProgress, Completed, Dismissed
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
