using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class IkinciElService : IIkinciElService
{
    private readonly IIkinciElRepository _ikinciElRepository;
    private readonly ITenantContext _tenantContext;

    public IkinciElService(IIkinciElRepository ikinciElRepository, ITenantContext tenantContext)
    {
        _ikinciElRepository = ikinciElRepository;
        _tenantContext = tenantContext;
    }

    public async Task<IEnumerable<IkinciElIslem>> GetAllAsync()
    {
        return await _ikinciElRepository.GetAllAsync();
    }

    public async Task<IkinciElIslem?> GetByIdAsync(string id)
    {
        return await _ikinciElRepository.GetByIdAsync(id);
    }

    public async Task<IEnumerable<IkinciElIslem>> GetByIslemTipiAsync(string islemTipi)
    {
        return await _ikinciElRepository.GetByIslemTipiAsync(islemTipi);
    }

    public async Task<IkinciElIslem> CreatePurchaseAsync(IkinciElAlimDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        if (string.IsNullOrEmpty(tenantId))
        {
            throw new UnauthorizedAccessException("Tenant ID not found");
        }

        var islem = new IkinciElIslem
        {
            TenantId = tenantId,
            İşlemTipi = "Alım",
            ÜrünID = dto.ÜrünID,
            IMEI = dto.IMEI,
            MüşteriBilgisi = new MusteriBilgi
            {
                AdSoyad = dto.MüşteriBilgisi.AdSoyad,
                Telefon = dto.MüşteriBilgisi.Telefon,
                Email = dto.MüşteriBilgisi.Email,
                KimlikNo = dto.MüşteriBilgisi.KimlikNo
            },
            İşlemTarihi = DateTime.UtcNow,
            GarantiSüresi = null,
            Fiyat = dto.Fiyat,
            ÖdemeTipi = dto.ÖdemeTipi,
            Takas = dto.Takas,
            KimlikBelgesiUrl = dto.KimlikBelgesiUrl
        };

        return await _ikinciElRepository.CreateAsync(islem);
    }

    public async Task<IkinciElIslem> CreateSaleAsync(IkinciElSatisDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        if (string.IsNullOrEmpty(tenantId))
        {
            throw new UnauthorizedAccessException("Tenant ID not found");
        }

        var islem = new IkinciElIslem
        {
            TenantId = tenantId,
            İşlemTipi = "Satım",
            ÜrünID = dto.ÜrünID,
            IMEI = dto.IMEI,
            MüşteriBilgisi = new MusteriBilgi
            {
                AdSoyad = dto.MüşteriBilgisi.AdSoyad,
                Telefon = dto.MüşteriBilgisi.Telefon,
                Email = dto.MüşteriBilgisi.Email,
                KimlikNo = dto.MüşteriBilgisi.KimlikNo
            },
            İşlemTarihi = DateTime.UtcNow,
            GarantiSüresi = dto.GarantiSüresi,
            Fiyat = dto.Fiyat,
            ÖdemeTipi = dto.ÖdemeTipi,
            KimlikBelgesiUrl = dto.KimlikBelgesiUrl
        };

        return await _ikinciElRepository.CreateAsync(islem);
    }

    public async Task<int> GetRemainingWarrantyDaysAsync(string islemId)
    {
        var islem = await _ikinciElRepository.GetByIdAsync(islemId);
        
        if (islem == null || islem.İşlemTipi != "Satım" || !islem.GarantiSüresi.HasValue)
        {
            return 0;
        }

        var warrantyEndDate = islem.İşlemTarihi.AddDays(islem.GarantiSüresi.Value);
        var remainingDays = (warrantyEndDate - DateTime.UtcNow).Days;

        return remainingDays > 0 ? remainingDays : 0;
    }

    public async Task<bool> UpdateAsync(string id, IkinciElUpdateDto dto)
    {
        var islem = await _ikinciElRepository.GetByIdAsync(id);
        
        if (islem == null)
        {
            return false;
        }

        // Update fields
        islem.IMEI = dto.IMEI;
        islem.MüşteriBilgisi = new MusteriBilgi
        {
            AdSoyad = dto.MüşteriBilgisi.AdSoyad,
            Telefon = dto.MüşteriBilgisi.Telefon,
            Email = dto.MüşteriBilgisi.Email,
            KimlikNo = dto.MüşteriBilgisi.KimlikNo
        };
        islem.Fiyat = dto.Fiyat;
        
        // Update payment type if provided
        if (!string.IsNullOrEmpty(dto.ÖdemeTipi))
        {
            islem.ÖdemeTipi = dto.ÖdemeTipi;
        }
        
        // Update warranty only for sales
        if (islem.İşlemTipi == "Satım" && dto.GarantiSüresi.HasValue)
        {
            islem.GarantiSüresi = dto.GarantiSüresi.Value;
        }
        
        return await _ikinciElRepository.UpdateAsync(id, islem);
    }

    public async Task<bool> UpdateKimlikBelgesiAsync(string islemId, string kimlikBelgesiUrl)
    {
        var islem = await _ikinciElRepository.GetByIdAsync(islemId);
        
        if (islem == null)
        {
            return false;
        }

        islem.KimlikBelgesiUrl = kimlikBelgesiUrl;
        
        return await _ikinciElRepository.UpdateAsync(islemId, islem);
    }
}
