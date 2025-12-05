using System.Net;
using System.Text.Json;
using MTYS.API.Exceptions;
using MTYS.API.Models;

namespace MTYS.API.Middleware;

public class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;
    private readonly IWebHostEnvironment _environment;

    public GlobalExceptionMiddleware(
        RequestDelegate next, 
        ILogger<GlobalExceptionMiddleware> logger,
        IWebHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var statusCode = GetStatusCode(exception);
        var apiError = CreateApiError(context, exception, statusCode);

        // Log the exception
        LogException(exception, context, statusCode);

        // Set response
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = statusCode;

        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        var json = JsonSerializer.Serialize(apiError, options);
        await context.Response.WriteAsync(json);
    }

    private int GetStatusCode(Exception exception)
    {
        return exception switch
        {
            TenantNotFoundException => StatusCodes.Status403Forbidden,
            UnauthorizedException => StatusCodes.Status401Unauthorized,
            ValidationException => StatusCodes.Status400BadRequest,
            NotFoundException => StatusCodes.Status404NotFound,
            DuplicateResourceException => StatusCodes.Status409Conflict,
            _ => StatusCodes.Status500InternalServerError
        };
    }

    private ApiError CreateApiError(HttpContext context, Exception exception, int statusCode)
    {
        var apiError = new ApiError
        {
            StatusCode = statusCode,
            Message = exception.Message,
            Path = context.Request.Path,
            Timestamp = DateTime.UtcNow
        };

        // Include stack trace in development environment
        if (_environment.IsDevelopment())
        {
            apiError.Details = exception.StackTrace;
        }

        // Include validation errors if ValidationException
        if (exception is ValidationException validationException)
        {
            apiError.ValidationErrors = validationException.Errors;
        }

        return apiError;
    }

    private void LogException(Exception exception, HttpContext context, int statusCode)
    {
        var logLevel = statusCode >= 500 ? LogLevel.Error : LogLevel.Warning;
        
        var tenantId = context.Items["TenantId"]?.ToString();
        var userId = context.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        
        _logger.Log(
            logLevel,
            exception,
            "Exception occurred: {ExceptionType} | Path: {Path} | Method: {Method} | StatusCode: {StatusCode} | Message: {Message} | TenantId: {TenantId} | UserId: {UserId}",
            exception.GetType().Name,
            context.Request.Path,
            context.Request.Method,
            statusCode,
            exception.Message,
            tenantId ?? "N/A",
            userId ?? "N/A"
        );
    }
}
