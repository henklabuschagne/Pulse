namespace BIPulseDashboard.API.Models.Entities;

public class Client
{
    public Guid Id { get; set; }
    public string ExternalClientId { get; set; } = string.Empty; // OnePage CRM Contact ID
    public string Name { get; set; } = string.Empty;
    public string? CompanyName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string Industry { get; set; } = string.Empty;
    public string Status { get; set; } = "Active"; // Active, Inactive, Prospect, Churned
    public decimal Value { get; set; } // Lifetime value
    public int? Satisfaction { get; set; } // 0-100
    public DateTime? LastContactDate { get; set; }
    public string? AccountManagerId { get; set; }
    public string? AccountManagerName { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? Country { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? LastSyncedAt { get; set; }
}
