using MTYS.API.Models;

namespace MTYS.API.Services;

public interface ITenantContext
{
    string? GetTenantId();
    Tenant? GetTenant();
    bool HasTenantAccess();
}
