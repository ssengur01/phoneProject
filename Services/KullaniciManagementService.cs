using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class KullaniciManagementService : IKullaniciManagementService
{
    private readonly IKullaniciRepository _kullaniciRepository;
    private readonly ITenantContext _tenantContext;

    public KullaniciManagementService(IKullaniciRepository kullaniciRepository, ITenantContext tenantContext)
    {
        _kullaniciRepository = kullaniciRepository;
        _tenantContext = tenantContext;
    }

    public async Task<IEnumerable<Kullanici>> GetAllAsync()
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _kullaniciRepository.GetAllByTenantAsync(tenantId);
    }

    public async Task<Kullanici?> GetByIdAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var user = await _kullaniciRepository.GetByIdAsync(id);
        
        // Ensure user belongs to current tenant
        if (user != null && user.TenantId != tenantId)
        {
            return null;
        }
        
        return user;
    }

    public async Task<Kullanici> CreateAsync(KullaniciCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");

        // Check if email already exists
        var existing = await _kullaniciRepository.GetByEmailAsync(dto.Email);
        if (existing != null && existing.TenantId == tenantId)
        {
            throw new InvalidOperationException("Bu email adresi zaten kayıtlı");
        }

        // Hash password
        var hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Sifre);

        var kullanici = new Kullanici
        {
            TenantId = tenantId,
            Ad = dto.Ad,
            Soyad = dto.Soyad,
            Email = dto.Email,
            Şifre = hashedPassword,
            Rol = dto.Rol,
            OlusturmaTarihi = DateTime.UtcNow
        };

        return await _kullaniciRepository.CreateAsync(kullanici);
    }

    public async Task<bool> UpdateAsync(string id, KullaniciUpdateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var existing = await _kullaniciRepository.GetByIdAsync(id);

        if (existing == null || existing.TenantId != tenantId)
        {
            return false;
        }

        // Check if email is being changed and if new email already exists
        if (existing.Email != dto.Email)
        {
            var emailExists = await _kullaniciRepository.GetByEmailAsync(dto.Email);
            if (emailExists != null && emailExists.TenantId == tenantId && emailExists.Id != id)
            {
                throw new InvalidOperationException("Bu email adresi zaten kayıtlı");
            }
        }

        existing.Ad = dto.Ad;
        existing.Soyad = dto.Soyad;
        existing.Email = dto.Email;
        existing.Rol = dto.Rol;

        // Update password if provided
        if (!string.IsNullOrEmpty(dto.Sifre))
        {
            existing.Şifre = BCrypt.Net.BCrypt.HashPassword(dto.Sifre);
        }

        return await _kullaniciRepository.UpdateAsync(id, existing);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var existing = await _kullaniciRepository.GetByIdAsync(id);

        if (existing == null || existing.TenantId != tenantId)
        {
            return false;
        }

        return await _kullaniciRepository.DeleteAsync(id);
    }
}
