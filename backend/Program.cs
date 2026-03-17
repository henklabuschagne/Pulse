using BIPulseDashboard.API.Data;
using BIPulseDashboard.API.Services;
using BIPulseDashboard.API.Services.Integrations;
using BIPulseDashboard.API.Middleware;
using BIPulseDashboard.API.Configuration;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Hangfire;
using Hangfire.SqlServer;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Database Configuration
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        sqlOptions => sqlOptions.CommandTimeout(180)
    ));

// CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000",
                "http://localhost:5173",
                "https://app-*.makeproxy-c.figma.site"
            )
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

// JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"] ?? throw new InvalidOperationException("JWT SecretKey not configured");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ClockSkew = TimeSpan.Zero
    };
});

// Integration Settings
builder.Services.Configure<ZohoSettings>(builder.Configuration.GetSection("Integrations:Zoho"));
builder.Services.Configure<AvazaSettings>(builder.Configuration.GetSection("Integrations:Avaza"));
builder.Services.Configure<OnePageCrmSettings>(builder.Configuration.GetSection("Integrations:OnePageCrm"));
builder.Services.Configure<AzureDevOpsSettings>(builder.Configuration.GetSection("Integrations:AzureDevOps"));

// HTTP Clients for External APIs
builder.Services.AddHttpClient("Zoho", client =>
{
    client.BaseAddress = new Uri("https://www.zohoapis.com/");
    client.Timeout = TimeSpan.FromSeconds(30);
});

builder.Services.AddHttpClient("Avaza", client =>
{
    client.BaseAddress = new Uri("https://api.avaza.com/");
    client.Timeout = TimeSpan.FromSeconds(30);
});

builder.Services.AddHttpClient("OnePageCrm", client =>
{
    client.BaseAddress = new Uri("https://app.onepagecrm.com/api/v3/");
    client.Timeout = TimeSpan.FromSeconds(30);
});

builder.Services.AddHttpClient("AzureDevOps", client =>
{
    client.Timeout = TimeSpan.FromSeconds(30);
});

// Register Integration Services
builder.Services.AddScoped<IZohoIntegrationService, ZohoIntegrationService>();
builder.Services.AddScoped<IAvazaIntegrationService, AvazaIntegrationService>();
builder.Services.AddScoped<IOnePageCrmIntegrationService, OnePageCrmIntegrationService>();
builder.Services.AddScoped<IAzureDevOpsIntegrationService, AzureDevOpsIntegrationService>();

// Register Business Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ISupportService, SupportService>();
builder.Services.AddScoped<IImplementationService, ImplementationService>();
builder.Services.AddScoped<IClientService, ClientService>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IQualityService, QualityService>();
builder.Services.AddScoped<IPulseService, PulseService>();
builder.Services.AddScoped<IMeetingService, MeetingService>();
builder.Services.AddScoped<INoteService, NoteService>();
builder.Services.AddScoped<ITaskService, TaskService>();
builder.Services.AddScoped<IIntegrationService, IntegrationService>();
builder.Services.AddScoped<ISyncEngine, SyncEngine>();

// Hangfire for Background Jobs
builder.Services.AddHangfire(configuration => configuration
    .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
    .UseSimpleAssemblyNameTypeSerializer()
    .UseRecommendedSerializerSettings()
    .UseSqlServerStorage(builder.Configuration.GetConnectionString("DefaultConnection"), new SqlServerStorageOptions
    {
        CommandBatchMaxTimeout = TimeSpan.FromMinutes(5),
        SlidingInvisibilityTimeout = TimeSpan.FromMinutes(5),
        QueuePollInterval = TimeSpan.Zero,
        UseRecommendedIsolationLevel = true,
        DisableGlobalLocks = true
    }));

builder.Services.AddHangfireServer();

// Memory Cache
builder.Services.AddMemoryCache();

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Global Error Handling Middleware
app.UseMiddleware<ErrorHandlingMiddleware>();

app.UseHttpsRedirection();
app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

// Hangfire Dashboard
app.UseHangfireDashboard("/hangfire", new DashboardOptions
{
    Authorization = new[] { new HangfireAuthorizationFilter() }
});

// Schedule Recurring Sync Jobs
RecurringJob.AddOrUpdate<ISyncEngine>(
    "sync-zoho-tickets",
    service => service.SyncZohoTicketsAsync(),
    "*/15 * * * *"); // Every 15 minutes

RecurringJob.AddOrUpdate<ISyncEngine>(
    "sync-avaza-projects",
    service => service.SyncAvazaProjectsAsync(),
    "*/30 * * * *"); // Every 30 minutes

RecurringJob.AddOrUpdate<ISyncEngine>(
    "sync-onepage-clients",
    service => service.SyncOnePageClientsAsync(),
    "0 * * * *"); // Every hour

RecurringJob.AddOrUpdate<ISyncEngine>(
    "sync-devops-builds",
    service => service.SyncAzureDevOpsBuildsAsync(),
    "*/10 * * * *"); // Every 10 minutes

app.MapControllers();

app.Run();
