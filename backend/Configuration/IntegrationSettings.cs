namespace BIPulseDashboard.API.Configuration;

public class ZohoSettings
{
    public string ClientId { get; set; } = string.Empty;
    public string ClientSecret { get; set; } = string.Empty;
    public string RedirectUri { get; set; } = string.Empty;
    public string Scope { get; set; } = string.Empty;
    public string DataCenter { get; set; } = "com";
    public string ApiBaseUrl { get; set; } = string.Empty;
    public string AuthUrl { get; set; } = string.Empty;
    public string TokenUrl { get; set; } = string.Empty;
    public int RateLimitPerMinute { get; set; } = 200;
}

public class AvazaSettings
{
    public string ApiKey { get; set; } = string.Empty;
    public string ApiBaseUrl { get; set; } = string.Empty;
    public int RateLimitPerMinute { get; set; } = 100;
}

public class OnePageCrmSettings
{
    public string UserId { get; set; } = string.Empty;
    public string ApiKey { get; set; } = string.Empty;
    public string ApiBaseUrl { get; set; } = string.Empty;
    public int RateLimitPerMinute { get; set; } = 120;
}

public class AzureDevOpsSettings
{
    public string Organization { get; set; } = string.Empty;
    public string Project { get; set; } = string.Empty;
    public string PersonalAccessToken { get; set; } = string.Empty;
    public string ApiBaseUrl { get; set; } = string.Empty;
    public string ApiVersion { get; set; } = "7.0";
    public int RateLimitPerMinute { get; set; } = 300;
}

public class HangfireAuthorizationFilter : Hangfire.Dashboard.IDashboardAuthorizationFilter
{
    public bool Authorize(Hangfire.Dashboard.DashboardContext context)
    {
        // In production, implement proper authentication
        // For now, allow access in development
        return true;
    }
}
