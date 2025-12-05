using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;
using MTYS.API.Exceptions;

namespace MTYS.API.Services;

public class YedekParcaService : IYedekParcaService
{
    private readonly IYedekParcaRepository _yedekParcaRepository;
    private readonly ITenantContext _tenantContext;

    public YedekParcaService(IYedekParcaRepository yedekParcaRepository, ITenantContext tenantContext)
    {
        _yedekParcaRepository = yedekParcaRepository;
        _tenantContext = tenantContext;
    }

    public async Task<IEnumerable<YedekParca>> GetAllAsync()
    {
        return await _yedekParcaRepository.GetAllAsync();
    }

    public async Task<YedekParca?> GetByIdAsync(string id)
    {
        var yedekParca = await _yedekParcaRepository.GetByIdAsync(id);
        
        if (yedekParca == null)
        {
            return null;
        }

        // Tenant izolasyonu kontrolü
        var tenantId = _tenantContext.GetTenantId();
        if (yedekParca.TenantId != tenantId)
        {
            throw new UnauthorizedException("Bu yedek parçaya erişim yetkiniz yok");
        }

        return yedekParca;
    }

    public async Task<IEnumerable<YedekParca>> GetStokta()
    {
        return await _yedekParcaRepository.GetStokta();
    }

    public async Task<YedekParca> CreateAsync(YedekParcaCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        if (string.IsNullOrEmpty(tenantId))
        {
            throw new UnauthorizedException("Tenant ID bulunamadı");
        }

        // Validasyon
        if (dto.StokAdedi < 0)
        {
            throw new ValidationException("Stok adedi 0 veya daha büyük olmalıdır");
        }

        if (dto.BirimFiyat <= 0)
        {
            throw new ValidationException("Birim fiyat 0'dan büyük olmalıdır");
        }

        var yedekParca = new YedekParca
        {
            TenantId = tenantId,
            ParcaAdi = dto.ParcaAdi,
            Kategori = dto.Kategori,
            UyumluMarka = dto.UyumluMarka,
            UyumluModel = dto.UyumluModel,
            StokAdedi = dto.StokAdedi,
            BirimFiyat = dto.BirimFiyat,
            FirmaAdi = dto.FirmaAdi,
            TedarikTarihi = dto.TedarikTarihi,
            Aciklama = dto.Aciklama,
            OlusturmaTarihi = DateTime.UtcNow
        };

        return await _yedekParcaRepository.CreateAsync(yedekParca);
    }

    public async Task<bool> UpdateAsync(string id, YedekParcaCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        
        var existingParca = await _yedekParcaRepository.GetByIdAsync(id);
        if (existingParca == null)
        {
            throw new NotFoundException("Yedek parça bulunamadı");
        }

        // Tenant izolasyonu kontrolü
        if (existingParca.TenantId != tenantId)
        {
            throw new UnauthorizedException("Bu yedek parçayı güncelleme yetkiniz yok");
        }

        // Validasyon
        if (dto.StokAdedi < 0)
        {
            throw new ValidationException("Stok adedi 0 veya daha büyük olmalıdır");
        }

        if (dto.BirimFiyat <= 0)
        {
            throw new ValidationException("Birim fiyat 0'dan büyük olmalıdır");
        }

        existingParca.ParcaAdi = dto.ParcaAdi;
        existingParca.Kategori = dto.Kategori;
        existingParca.UyumluMarka = dto.UyumluMarka;
        existingParca.UyumluModel = dto.UyumluModel;
        existingParca.StokAdedi = dto.StokAdedi;
        existingParca.BirimFiyat = dto.BirimFiyat;
        existingParca.FirmaAdi = dto.FirmaAdi;
        existingParca.TedarikTarihi = dto.TedarikTarihi;
        existingParca.Aciklama = dto.Aciklama;
        existingParca.GuncellemeTarihi = DateTime.UtcNow;

        return await _yedekParcaRepository.UpdateAsync(id, existingParca);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId();
        
        var existingParca = await _yedekParcaRepository.GetByIdAsync(id);
        if (existingParca == null)
        {
            throw new NotFoundException("Yedek parça bulunamadı");
        }

        // Tenant izolasyonu kontrolü
        if (existingParca.TenantId != tenantId)
        {
            throw new UnauthorizedException("Bu yedek parçayı silme yetkiniz yok");
        }

        return await _yedekParcaRepository.DeleteAsync(id);
    }

    public async Task<bool> UpdateStokAsync(string id, int miktar)
    {
        var tenantId = _tenantContext.GetTenantId();
        
        var existingParca = await _yedekParcaRepository.GetByIdAsync(id);
        if (existingParca == null)
        {
            throw new NotFoundException("Yedek parça bulunamadı");
        }

        // Tenant izolasyonu kontrolü
        if (existingParca.TenantId != tenantId)
        {
            throw new UnauthorizedException("Bu yedek parçanın stokunu güncelleme yetkiniz yok");
        }

        // Stok yetersizliği kontrolü (azaltma durumunda)
        if (miktar < 0 && existingParca.StokAdedi + miktar < 0)
        {
            throw new ValidationException($"Stok yetersiz. Mevcut stok: {existingParca.StokAdedi}");
        }

        return await _yedekParcaRepository.UpdateStokAsync(id, miktar);
    }
}
