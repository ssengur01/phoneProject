using MTYS.API.Models;

namespace MTYS.API.Services;

public class TenantContext : ITenantContext
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public TenantContext(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public string? GetTenantId()
    {
        return _httpContextAccessor.HttpContext?.Items["TenantId"]?.ToString();
    }

    public Tenant? GetTenant()
    {
        return _httpContextAccessor.HttpContext?.Items["Tenant"] as Tenant;
    }

    public bool HasTenantAccess()
    {
        var tenantId = GetTenantId();
        var tenant = GetTenant();
        
        return !string.IsNullOrEmpty(tenantId) && tenant != null && tenant.AktifMi;
    }
}
