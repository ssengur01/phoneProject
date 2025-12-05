using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class PersonelService : IPersonelService
{
    private readonly IPersonelRepository _personelRepository;
    private readonly ITenantContext _tenantContext;

    public PersonelService(IPersonelRepository personelRepository, ITenantContext tenantContext)
    {
        _personelRepository = personelRepository;
        _tenantContext = tenantContext;
    }

    public async Task<IEnumerable<Personel>> GetAllAsync()
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _personelRepository.GetAllAsync(tenantId);
    }

    public async Task<Personel?> GetByIdAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _personelRepository.GetByIdAsync(id, tenantId);
    }

    public async Task<IEnumerable<Personel>> GetByDurumAsync(string durum)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _personelRepository.GetByDurumAsync(tenantId, durum);
    }

    public async Task<Personel> CreateAsync(PersonelCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");

        // Check if email already exists
        var existing = await _personelRepository.GetByEmailAsync(dto.Email, tenantId);
        if (existing != null)
        {
            throw new InvalidOperationException("Bu email adresi zaten kayıtlı");
        }

        var personel = new Personel
        {
            TenantId = tenantId,
            Ad = dto.Ad,
            Soyad = dto.Soyad,
            Email = dto.Email,
            Telefon = dto.Telefon,
            Pozisyon = dto.Pozisyon,
            Departman = dto.Departman,
            Maas = dto.Maas,
            IseBaslamaTarihi = dto.IseBaslamaTarihi ?? DateTime.UtcNow,
            Durum = "Aktif",
            Adres = dto.Adres,
            TcKimlikNo = dto.TcKimlikNo,
            Notlar = dto.Notlar,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        return await _personelRepository.CreateAsync(personel);
    }

    public async Task<bool> UpdateAsync(string id, PersonelUpdateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var existing = await _personelRepository.GetByIdAsync(id, tenantId);

        if (existing == null)
        {
            return false;
        }

        // Check if email is being changed and if new email already exists
        if (existing.Email != dto.Email)
        {
            var emailExists = await _personelRepository.GetByEmailAsync(dto.Email, tenantId);
            if (emailExists != null && emailExists.Id != id)
            {
                throw new InvalidOperationException("Bu email adresi zaten kayıtlı");
            }
        }

        existing.Ad = dto.Ad;
        existing.Soyad = dto.Soyad;
        existing.Email = dto.Email;
        existing.Telefon = dto.Telefon;
        existing.Pozisyon = dto.Pozisyon;
        existing.Departman = dto.Departman;
        existing.Maas = dto.Maas;
        existing.Durum = dto.Durum;
        existing.Adres = dto.Adres;
        existing.TcKimlikNo = dto.TcKimlikNo;
        existing.Notlar = dto.Notlar;
        if (dto.IseBaslamaTarihi.HasValue)
        {
            existing.IseBaslamaTarihi = dto.IseBaslamaTarihi.Value;
        }

        return await _personelRepository.UpdateAsync(id, tenantId, existing);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _personelRepository.DeleteAsync(id, tenantId);
    }
}
