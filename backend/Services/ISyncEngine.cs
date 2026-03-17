namespace BIPulseDashboard.API.Services;

public interface ISyncEngine
{
    Task<SyncResult> SyncZohoTicketsAsync();
    Task<SyncResult> SyncAvazaProjectsAsync();
    Task<SyncResult> SyncOnePageClientsAsync();
    Task<SyncResult> SyncAzureDevOpsBuildsAsync();
    Task<SyncResult> SyncIntegrationAsync(Guid integrationId, bool forceFullSync = false);
}

public class SyncResult
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public int RecordsSynced { get; set; }
    public int RecordsFailed { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public List<string> Errors { get; set; } = new();
}
