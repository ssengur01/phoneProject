using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;
using MongoDB.Driver;

namespace MTYS.API.Middleware;

public class TenantMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<TenantMiddleware> _logger;

    public TenantMiddleware(RequestDelegate next, ILogger<TenantMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context, IJwtService jwtService, IMongoDbContext mongoDbContext)
    {
        // Extract JWT token from Authorization header
        var authHeader = context.Request.Headers["Authorization"].FirstOrDefault();
        
        if (!string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
        {
            var token = authHeader.Substring("Bearer ".Length).Trim();
            
            // Decode token and extract TenantId claim
            var tenantId = jwtService.GetTenantIdFromToken(token);
            
            if (!string.IsNullOrEmpty(tenantId))
            {
                // SuperAdmin doesn't have a real tenant, skip tenant validation
                if (tenantId == "superadmin")
                {
                    context.Items["TenantId"] = tenantId;
                    context.Items["IsSuperAdmin"] = true;
                    _logger.LogDebug("SuperAdmin access granted, Path: {Path}, Method: {Method}", 
                        context.Request.Path, context.Request.Method);
                }
                else
                {
                    // Validate tenant exists and is active
                    var tenantsCollection = mongoDbContext.GetCollection<Tenant>("tenants");
                    var tenant = await tenantsCollection
                        .Find(t => t.Id == tenantId)
                        .FirstOrDefaultAsync();
                    
                    if (tenant == null)
                    {
                        _logger.LogWarning("Tenant access denied: Tenant not found for TenantId: {TenantId}, Path: {Path}", 
                            tenantId, context.Request.Path);
                        context.Response.StatusCode = 403;
                        await context.Response.WriteAsJsonAsync(new 
                        { 
                            error = "Tenant not found",
                            message = "The specified tenant does not exist"
                        });
                        return;
                    }
                    
                    if (!tenant.AktifMi)
                    {
                        _logger.LogWarning("Tenant access denied: Inactive tenant for TenantId: {TenantId}, TenantName: {TenantName}, Path: {Path}", 
                            tenantId, tenant.FirmaAdı, context.Request.Path);
                        context.Response.StatusCode = 403;
                        await context.Response.WriteAsJsonAsync(new 
                        { 
                            error = "Tenant inactive",
                            message = "The tenant account is inactive"
                        });
                        return;
                    }
                    
                    // Attach TenantId and Tenant object to HttpContext.Items
                    context.Items["TenantId"] = tenantId;
                    context.Items["Tenant"] = tenant;
                    
                    _logger.LogDebug("Tenant access granted for TenantId: {TenantId}, TenantName: {TenantName}, Path: {Path}, Method: {Method}", 
                        tenantId, tenant.FirmaAdı, context.Request.Path, context.Request.Method);
                }
            }
        }
        
        await _next(context);
    }
}
