# Logging and Monitoring Documentation

## Overview

MTYS API implements comprehensive logging and monitoring using Serilog for structured logging. This document describes the logging implementation and how to use it effectively.

## Logging Configuration

### Serilog Setup

The application uses Serilog with the following configuration:

- **Console Sink**: Outputs logs to console with colored formatting
- **File Sink**: Writes logs to rolling daily files in the `logs/` directory
- **Retention**: Log files are retained for 30 days
- **Enrichers**: Machine name, thread ID, and application name

### Log Levels

- **Debug**: Detailed information for debugging (Development only)
- **Information**: General informational messages
- **Warning**: Warning messages for non-critical issues
- **Error**: Error messages for failures
- **Fatal**: Critical failures that cause application termination

### Configuration Files

#### appsettings.json (Production)
```json
{
  "Serilog": {
    "MinimumLevel": {
      "Default": "Information",
      "Override": {
        "Microsoft": "Warning",
        "Microsoft.AspNetCore": "Warning",
        "System": "Warning",
        "MTYS.API": "Information"
      }
    }
  }
}
```

#### appsettings.Development.json (Development)
```json
{
  "Serilog": {
    "MinimumLevel": {
      "Default": "Debug",
      "Override": {
        "Microsoft": "Information",
        "MTYS.API": "Debug"
      }
    }
  }
}
```

## Logging Features

### 1. Authentication Logging

**Location**: `Services/AuthService.cs`

Logs all authentication attempts including:
- Login attempts (successful and failed)
- Registration attempts
- Invalid credentials
- Inactive tenant access attempts

**Example Log Entries**:
```
[12:34:56 INF] Login attempt for email: user@example.com
[12:34:57 INF] Login successful for UserId: 507f1f77bcf86cd799439011, Email: user@example.com, TenantId: 507f191e810c19729de860ea, Role: Admin
[12:35:01 WRN] Login failed: Invalid password for email: user@example.com, UserId: 507f1f77bcf86cd799439011
```

### 2. Tenant Access Logging

**Location**: `Middleware/TenantMiddleware.cs`

Logs tenant validation and access:
- Tenant validation on each request
- Inactive tenant access attempts
- Tenant not found errors

**Example Log Entries**:
```
[12:34:58 DBG] Tenant access granted for TenantId: 507f191e810c19729de860ea, TenantName: ABC Mobile Shop, Path: /api/envanter, Method: GET
[12:35:02 WRN] Tenant access denied: Inactive tenant for TenantId: 507f191e810c19729de860ea, TenantName: ABC Mobile Shop, Path: /api/envanter
```

### 3. Database Query Performance Logging

**Location**: `Repositories/TenantRepository.cs`

Automatically logs all database queries with:
- Query execution time
- Slow query detection (> 1000ms)
- Query operation name
- Collection name
- Tenant ID

**Example Log Entries**:
```
[12:34:59 DBG] Query executed: GetAllAsync on envanter took 45ms for TenantId: 507f191e810c19729de860ea
[12:35:05 WRN] Slow query detected: GetAllAsync on envanter took 1523ms for TenantId: 507f191e810c19729de860ea
[12:35:10 ERR] Query failed: GetByIdAsync(id: 507f1f77bcf86cd799439011) on envanter after 234ms for TenantId: 507f191e810c19729de860ea
```

### 4. HTTP Request Logging

**Location**: `Program.cs` (Serilog Request Logging Middleware)

Logs all HTTP requests with:
- Request method and path
- Response status code
- Elapsed time
- User agent
- Tenant ID (if available)
- User ID (if authenticated)

**Example Log Entries**:
```
[12:35:00 INF] HTTP GET /api/envanter responded 200 in 156.7890ms {"RequestHost": "localhost:5000", "TenantId": "507f191e810c19729de860ea", "UserId": "507f1f77bcf86cd799439011"}
```

### 5. Exception Logging

**Location**: `Middleware/GlobalExceptionMiddleware.cs`

Logs all exceptions with:
- Exception type
- Request path and method
- Status code
- Error message
- Tenant ID and User ID (if available)
- Stack trace (Development only)

**Example Log Entries**:
```
[12:35:15 WRN] Exception occurred: NotFoundException | Path: /api/envanter/507f1f77bcf86cd799439011 | Method: GET | StatusCode: 404 | Message: Inventory item not found | TenantId: 507f191e810c19729de860ea | UserId: 507f1f77bcf86cd799439011
[12:35:20 ERR] Exception occurred: Exception | Path: /api/envanter | Method: POST | StatusCode: 500 | Message: Database connection failed | TenantId: 507f191e810c19729de860ea | UserId: 507f1f77bcf86cd799439011
```

## Log File Structure

### File Location
Logs are written to: `logs/mtys-YYYYMMDD.log`

### File Rotation
- New file created daily
- Files retained for 30 days
- Automatic cleanup of old files

### Log Format
```
2024-01-15 12:34:56.789 +00:00 [INF] Login successful for UserId: 507f1f77bcf86cd799439011, Email: user@example.com, TenantId: 507f191e810c19729de860ea, Role: Admin {"SourceContext": "MTYS.API.Services.AuthService", "Application": "MTYS"}
```

## Monitoring Best Practices

### 1. Monitor Authentication Failures
Watch for repeated login failures which may indicate:
- Brute force attacks
- User credential issues
- System configuration problems

### 2. Track Slow Queries
Queries taking > 1000ms are logged as warnings. Investigate:
- Missing indexes
- Large result sets
- Complex queries
- Database performance issues

### 3. Monitor Tenant Access Patterns
Track tenant access to identify:
- Inactive tenant access attempts
- Unusual access patterns
- Potential security issues

### 4. Review Error Logs
Regularly review error logs for:
- Application exceptions
- Database connection issues
- Integration failures

## Performance Tuning

### Slow Query Threshold
The default slow query threshold is 1000ms. To adjust:

```csharp
// In Repositories/TenantRepository.cs
private const int SlowQueryThresholdMs = 1000; // Adjust as needed
```

### Log Level Adjustment
To reduce log volume in production:

```json
{
  "Serilog": {
    "MinimumLevel": {
      "Default": "Warning"  // Only log warnings and above
    }
  }
}
```

## Troubleshooting

### No Logs Generated
1. Check write permissions on `logs/` directory
2. Verify Serilog configuration in appsettings.json
3. Check console output for Serilog initialization errors

### Log Files Too Large
1. Reduce log level to Warning or Error
2. Adjust retention period
3. Implement log file size limits

### Missing Context Information
1. Ensure middleware order is correct in Program.cs
2. Verify TenantMiddleware is registered after Authentication
3. Check JWT token contains required claims

## Integration with Monitoring Tools

The structured logging format is compatible with:
- **Seq**: Structured log server
- **Elasticsearch**: Log aggregation and search
- **Application Insights**: Azure monitoring
- **Splunk**: Enterprise log management

To integrate, add the appropriate Serilog sink package and configuration.

## Security Considerations

1. **Sensitive Data**: Never log passwords, tokens, or sensitive customer data
2. **PII Protection**: Be cautious with personally identifiable information
3. **Log Access**: Restrict access to log files in production
4. **Retention**: Follow data retention policies for your organization

## Example Queries

### Find Failed Login Attempts
```bash
grep "Login failed" logs/mtys-*.log
```

### Find Slow Queries
```bash
grep "Slow query detected" logs/mtys-*.log
```

### Find Errors for Specific Tenant
```bash
grep "TenantId: 507f191e810c19729de860ea" logs/mtys-*.log | grep "ERR"
```

### Count Requests by Status Code
```bash
grep "responded" logs/mtys-*.log | awk '{print $6}' | sort | uniq -c
```
