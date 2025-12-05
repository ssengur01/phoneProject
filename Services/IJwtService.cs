using MTYS.API.Models;

namespace MTYS.API.Services;

public interface IJwtService
{
    string GenerateToken(Kullanici user, string? tenantId, string role);
    bool ValidateToken(string token);
    string? GetTenantIdFromToken(string token);
    string? GetRoleFromToken(string token);
}
