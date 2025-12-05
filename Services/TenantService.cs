using MongoDB.Driver;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class TenantService : ITenantService
{
    private readonly ITenantRepository _tenantRepository;

    public TenantService(ITenantRepository tenantRepository)
    {
        _tenantRepository = tenantRepository;
    }

    public async Task<Tenant?> GetTenantAsync(string id)
    {
        var tenant = await _tenantRepository.GetByIdAsync(id);
        
        if (tenant == null)
        {
            return null;
        }

        if (!tenant.AktifMi)
        {
            throw new UnauthorizedAccessException("Tenant is not active");
        }

        return tenant;
    }

    public async Task<bool> UpdateTenantAsync(string id, Tenant tenant)
    {
        var existingTenant = await _tenantRepository.GetByIdAsync(id);
        
        if (existingTenant == null)
        {
            return false;
        }

        if (!existingTenant.AktifMi)
        {
            throw new UnauthorizedAccessException("Tenant is not active");
        }

        return await _tenantRepository.UpdateAsync(id, tenant);
    }

    // Super Admin methods
    public async Task<IEnumerable<Tenant>> GetAllTenantsAsync()
    {
        return await _tenantRepository.GetAllAsync();
    }

    public async Task<Tenant?> GetByIdAsync(string id)
    {
        return await _tenantRepository.GetByIdAsync(id);
    }

    public async Task<Tenant> CreateTenantAsync(TenantCreateDto dto)
    {
        // Create tenant first
        var tenant = new Tenant
        {
            FirmaAdı = dto.FirmaAdi,
            AbonelikTipi = dto.AbonelikTipi,
            AktifMi = dto.AktifMi,
            BaşlangıçTarihi = DateTime.UtcNow,
            BitisTarihi = DateTime.UtcNow.AddMonths(dto.AbonelikSuresiAy),
            FaturaAdresi = dto.FaturaAdresi,
            VergiNo = dto.VergiNo
        };

        var createdTenant = await _tenantRepository.CreateAsync(tenant);

        // Create admin user for this tenant
        var adminUser = new Kullanici
        {
            TenantId = createdTenant.Id,
            Ad = dto.AdminAd,
            Soyad = dto.AdminSoyad,
            Email = dto.AdminEmail,
            Şifre = BCrypt.Net.BCrypt.HashPassword(dto.AdminSifre),
            Rol = "Admin",
            OlusturmaTarihi = DateTime.UtcNow
        };

        // Save admin user to database
        var kullaniciCollection = _tenantRepository.GetKullaniciCollection();
        await kullaniciCollection.InsertOneAsync(adminUser);

        return createdTenant;
    }

    public async Task<bool> UpdateTenantAdminAsync(string id, TenantUpdateAdminDto dto)
    {
        var tenant = await _tenantRepository.GetByIdAsync(id);
        if (tenant == null) return false;

        if (!string.IsNullOrEmpty(dto.FirmaAdi))
            tenant.FirmaAdı = dto.FirmaAdi;
        
        if (!string.IsNullOrEmpty(dto.AbonelikTipi))
            tenant.AbonelikTipi = dto.AbonelikTipi;
        
        if (dto.FaturaAdresi != null)
            tenant.FaturaAdresi = dto.FaturaAdresi;
        
        if (dto.VergiNo != null)
            tenant.VergiNo = dto.VergiNo;
        
        if (dto.BitisTarihi.HasValue)
            tenant.BitisTarihi = dto.BitisTarihi;
        
        if (dto.AktifMi.HasValue)
            tenant.AktifMi = dto.AktifMi.Value;

        return await _tenantRepository.UpdateAsync(id, tenant);
    }

    public async Task<bool> UpdateTenantStatusAsync(string id, bool aktifMi)
    {
        var tenant = await _tenantRepository.GetByIdAsync(id);
        if (tenant == null) return false;

        tenant.AktifMi = aktifMi;
        return await _tenantRepository.UpdateAsync(id, tenant);
    }

    public async Task<bool> ExtendSubscriptionAsync(string id, int months)
    {
        var tenant = await _tenantRepository.GetByIdAsync(id);
        if (tenant == null) return false;

        if (tenant.BitisTarihi.HasValue)
        {
            // If subscription already expired, extend from now
            if (tenant.BitisTarihi.Value < DateTime.UtcNow)
            {
                tenant.BitisTarihi = DateTime.UtcNow.AddMonths(months);
            }
            else
            {
                // Otherwise extend from current end date
                tenant.BitisTarihi = tenant.BitisTarihi.Value.AddMonths(months);
            }
        }
        else
        {
            tenant.BitisTarihi = DateTime.UtcNow.AddMonths(months);
        }

        return await _tenantRepository.UpdateAsync(id, tenant);
    }

    public async Task<SuperAdminStatsDto> GetSuperAdminStatsAsync()
    {
        var tenants = await _tenantRepository.GetAllAsync();
        var tenantList = tenants.ToList();

        var stats = new SuperAdminStatsDto
        {
            ToplamTenant = tenantList.Count,
            AktifTenant = tenantList.Count(t => t.AktifMi),
            PasifTenant = tenantList.Count(t => !t.AktifMi),
            SuresiDolanTenant = tenantList.Count(t => 
                t.BitisTarihi.HasValue && t.BitisTarihi.Value < DateTime.UtcNow),
            SuresiDolmakUzereTenant = tenantList.Count(t => 
                t.BitisTarihi.HasValue 
                && t.BitisTarihi.Value > DateTime.UtcNow 
                && (t.BitisTarihi.Value - DateTime.UtcNow).TotalDays <= 30),
            AbonelikTipiDagilimi = tenantList
                .GroupBy(t => t.AbonelikTipi ?? "Basic")
                .ToDictionary(g => g.Key, g => g.Count())
        };

        return stats;
    }

    public async Task<IEnumerable<TenantUserDto>> GetTenantUsersAsync(string tenantId)
    {
        var kullaniciCollection = _tenantRepository.GetKullaniciCollection();
        var users = await kullaniciCollection
            .Find(u => u.TenantId == tenantId)
            .ToListAsync();

        return users.Select(u => new TenantUserDto
        {
            Id = u.Id,
            Ad = u.Ad,
            Soyad = u.Soyad,
            Email = u.Email,
            Rol = u.Rol,
            OlusturmaTarihi = u.OlusturmaTarihi
        }).OrderBy(u => u.Rol).ThenBy(u => u.Ad);
    }

    public async Task<bool> UpdateUserAsync(string userId, UpdateUserDto dto)
    {
        var kullaniciCollection = _tenantRepository.GetKullaniciCollection();
        var user = await kullaniciCollection
            .Find(u => u.Id == userId)
            .FirstOrDefaultAsync();

        if (user == null) return false;

        // Update email if provided
        if (!string.IsNullOrEmpty(dto.Email))
        {
            user.Email = dto.Email;
        }

        // Update password if provided
        if (!string.IsNullOrEmpty(dto.Sifre))
        {
            user.Şifre = BCrypt.Net.BCrypt.HashPassword(dto.Sifre);
        }

        var result = await kullaniciCollection.ReplaceOneAsync(u => u.Id == userId, user);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteUserAsync(string userId)
    {
        var kullaniciCollection = _tenantRepository.GetKullaniciCollection();
        var result = await kullaniciCollection.DeleteOneAsync(u => u.Id == userId);
        return result.DeletedCount > 0;
    }

    public async Task<bool> DeleteTenantAsync(string tenantId)
    {
        // First, delete all users associated with this tenant
        var kullaniciCollection = _tenantRepository.GetKullaniciCollection();
        await kullaniciCollection.DeleteManyAsync(u => u.TenantId == tenantId);

        // Then delete the tenant itself
        var result = await _tenantRepository.DeleteAsync(tenantId);
        return result;
    }
}
