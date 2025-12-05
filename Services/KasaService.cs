using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class KasaService : IKasaService
{
    private readonly IKasaRepository _kasaRepository;
    private readonly ITenantContext _tenantContext;

    public KasaService(IKasaRepository kasaRepository, ITenantContext tenantContext)
    {
        _kasaRepository = kasaRepository;
        _tenantContext = tenantContext;
    }

    public async Task<IEnumerable<Kasa>> GetAllAsync()
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _kasaRepository.GetAllAsync(tenantId);
    }

    public async Task<Kasa?> GetByIdAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _kasaRepository.GetByIdAsync(id, tenantId);
    }

    public async Task<IEnumerable<Kasa>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _kasaRepository.GetByDateRangeAsync(tenantId, startDate, endDate);
    }

    public async Task<IEnumerable<Kasa>> GetByIslemTipiAsync(string islemTipi)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _kasaRepository.GetByIslemTipiAsync(tenantId, islemTipi);
    }

    public async Task<IEnumerable<Kasa>> GetByKategoriAsync(string kategori)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _kasaRepository.GetByKategoriAsync(tenantId, kategori);
    }

    public async Task<KasaOzetDto> GetOzetAsync()
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var allTransactions = await _kasaRepository.GetAllAsync(tenantId);

        var gelirler = allTransactions.Where(k => k.IslemTipi == "Gelir");
        var giderler = allTransactions.Where(k => k.IslemTipi == "Gider");

        var toplamGelir = gelirler.Sum(k => k.Tutar);
        var toplamGider = giderler.Sum(k => k.Tutar);

        var nakitGelir = gelirler.Where(k => k.OdemeTipi == "Nakit").Sum(k => k.Tutar);
        var nakitGider = giderler.Where(k => k.OdemeTipi == "Nakit").Sum(k => k.Tutar);

        var krediKartiGelir = gelirler.Where(k => k.OdemeTipi == "Kredi Kartı").Sum(k => k.Tutar);
        var krediKartiGider = giderler.Where(k => k.OdemeTipi == "Kredi Kartı").Sum(k => k.Tutar);

        var bankaGelir = gelirler.Where(k => k.OdemeTipi == "Banka Transferi").Sum(k => k.Tutar);
        var bankaGider = giderler.Where(k => k.OdemeTipi == "Banka Transferi").Sum(k => k.Tutar);

        var cekGelir = gelirler.Where(k => k.OdemeTipi == "Çek").Sum(k => k.Tutar);
        var cekGider = giderler.Where(k => k.OdemeTipi == "Çek").Sum(k => k.Tutar);

        return new KasaOzetDto
        {
            ToplamGelir = toplamGelir,
            ToplamGider = toplamGider,
            Bakiye = toplamGelir - toplamGider,
            NakitBakiye = nakitGelir - nakitGider,
            KrediKartiBakiye = krediKartiGelir - krediKartiGider,
            BankaTransferiBakiye = bankaGelir - bankaGider,
            CekBakiye = cekGelir - cekGider
        };
    }

    public async Task<Kasa> CreateAsync(KasaCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");

        var kasa = new Kasa
        {
            TenantId = tenantId,
            IslemTipi = dto.IslemTipi,
            Kategori = dto.Kategori,
            Tutar = dto.Tutar,
            Aciklama = dto.Aciklama,
            OdemeTipi = dto.OdemeTipi,
            Referans = dto.Referans,
            Tarih = dto.Tarih ?? DateTime.UtcNow,
            CreatedBy = null,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        return await _kasaRepository.CreateAsync(kasa);
    }

    public async Task<bool> UpdateAsync(string id, KasaUpdateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var existing = await _kasaRepository.GetByIdAsync(id, tenantId);

        if (existing == null)
        {
            return false;
        }

        existing.IslemTipi = dto.IslemTipi;
        existing.Kategori = dto.Kategori;
        existing.Tutar = dto.Tutar;
        existing.Aciklama = dto.Aciklama;
        existing.OdemeTipi = dto.OdemeTipi;
        existing.Referans = dto.Referans;
        if (dto.Tarih.HasValue)
        {
            existing.Tarih = dto.Tarih.Value;
        }

        return await _kasaRepository.UpdateAsync(id, tenantId, existing);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _kasaRepository.DeleteAsync(id, tenantId);
    }
}
