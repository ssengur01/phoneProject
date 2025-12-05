using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface ITenantService
{
    Task<Tenant?> GetTenantAsync(string id);
    Task<bool> UpdateTenantAsync(string id, Tenant tenant);
    
    // Super Admin methods
    Task<IEnumerable<Tenant>> GetAllTenantsAsync();
    Task<Tenant?> GetByIdAsync(string id);
    Task<Tenant> CreateTenantAsync(TenantCreateDto dto);
    Task<bool> UpdateTenantAdminAsync(string id, TenantUpdateAdminDto dto);
    Task<bool> UpdateTenantStatusAsync(string id, bool aktifMi);
    Task<bool> ExtendSubscriptionAsync(string id, int months);
    Task<SuperAdminStatsDto> GetSuperAdminStatsAsync();
    Task<IEnumerable<TenantUserDto>> GetTenantUsersAsync(string tenantId);
    Task<bool> UpdateUserAsync(string userId, UpdateUserDto dto);
    Task<bool> DeleteUserAsync(string userId);
    Task<bool> DeleteTenantAsync(string tenantId);
}
