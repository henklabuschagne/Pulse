using System.Net;
using System.Text.Json;
using BIPulseDashboard.API.Models.DTOs;

namespace BIPulseDashboard.API.Middleware;

public class ErrorHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ErrorHandlingMiddleware> _logger;

    public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An unhandled exception occurred");
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var response = context.Response;
        response.ContentType = "application/json";

        var errorResponse = new ApiResponse<object>
        {
            Success = false,
            Message = "An error occurred while processing your request"
        };

        switch (exception)
        {
            case UnauthorizedAccessException:
                response.StatusCode = (int)HttpStatusCode.Unauthorized;
                errorResponse.Message = "Unauthorized access";
                break;

            case KeyNotFoundException:
                response.StatusCode = (int)HttpStatusCode.NotFound;
                errorResponse.Message = "Resource not found";
                break;

            case ArgumentException:
            case InvalidOperationException:
                response.StatusCode = (int)HttpStatusCode.BadRequest;
                errorResponse.Message = exception.Message;
                break;

            case IntegrationException integrationEx:
                response.StatusCode = (int)HttpStatusCode.BadGateway;
                errorResponse.Message = $"Integration error: {integrationEx.Message}";
                errorResponse.Errors = new[] { integrationEx.InnerException?.Message ?? "" };
                break;

            case RateLimitException rateLimitEx:
                response.StatusCode = (int)HttpStatusCode.TooManyRequests;
                errorResponse.Message = "Rate limit exceeded. Please try again later.";
                response.Headers.Add("Retry-After", rateLimitEx.RetryAfter.ToString());
                break;

            default:
                response.StatusCode = (int)HttpStatusCode.InternalServerError;
                errorResponse.Message = "An unexpected error occurred";
                break;
        }

        var result = JsonSerializer.Serialize(errorResponse, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await response.WriteAsync(result);
    }
}

// Custom Exception Classes
public class IntegrationException : Exception
{
    public string IntegrationType { get; set; }
    
    public IntegrationException(string integrationType, string message, Exception? innerException = null)
        : base(message, innerException)
    {
        IntegrationType = integrationType;
    }
}

public class RateLimitException : Exception
{
    public int RetryAfter { get; set; }
    
    public RateLimitException(string message, int retryAfter) : base(message)
    {
        RetryAfter = retryAfter;
    }
}
