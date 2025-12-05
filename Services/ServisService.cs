using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class ServisService : IServisService
{
    private readonly IServisRepository _servisRepository;
    private readonly IServisIslemRepository _servisIslemRepository;
    private readonly ITenantContext _tenantContext;
    private readonly INotificationService _notificationService;
    private readonly IYedekParcaService _yedekParcaService;

    public ServisService(
        IServisRepository servisRepository,
        IServisIslemRepository servisIslemRepository,
        ITenantContext tenantContext,
        INotificationService notificationService,
        IYedekParcaService yedekParcaService)
    {
        _servisRepository = servisRepository;
        _servisIslemRepository = servisIslemRepository;
        _tenantContext = tenantContext;
        _notificationService = notificationService;
        _yedekParcaService = yedekParcaService;
    }

    public async Task<IEnumerable<ServisKaydi>> GetAllAsync()
    {
        return await _servisRepository.GetAllAsync();
    }

    public async Task<ServisKaydi?> GetByIdAsync(string id)
    {
        return await _servisRepository.GetByIdAsync(id);
    }

    public async Task<IEnumerable<ServisKaydi>> GetByDurumAsync(string durum)
    {
        return await _servisRepository.GetByDurumAsync(durum);
    }

    public async Task<ServisKaydi> CreateAsync(ServisKaydiCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        if (string.IsNullOrEmpty(tenantId))
        {
            throw new UnauthorizedAccessException("Tenant ID not found");
        }

        var servisKaydi = new ServisKaydi
        {
            TenantId = tenantId,
            MüşteriBilgisi = new MusteriBilgi
            {
                AdSoyad = dto.MüşteriBilgisi.AdSoyad,
                Telefon = dto.MüşteriBilgisi.Telefon,
                Email = dto.MüşteriBilgisi.Email,
                KimlikNo = dto.MüşteriBilgisi.KimlikNo
            },
            CihazIMEI = dto.CihazIMEI,
            ArızaAçıklaması = dto.ArızaAçıklaması,
            KayıtTarihi = DateTime.UtcNow,
            Durum = "Giriş",
            İşlemPersoneli = dto.İşlemPersoneli,
            ÜcretTeklifi = dto.ÜcretTeklifi,
            OnaylandıMı = false
        };

        return await _servisRepository.CreateAsync(servisKaydi);
    }

    public async Task<ServisKaydi> UpdateAsync(string id, ServisKaydiCreateDto dto)
    {
        var existingRecord = await _servisRepository.GetByIdAsync(id);
        if (existingRecord == null)
        {
            throw new InvalidOperationException("Service record not found");
        }

        // Update fields
        existingRecord.MüşteriBilgisi = new MusteriBilgi
        {
            AdSoyad = dto.MüşteriBilgisi.AdSoyad,
            Telefon = dto.MüşteriBilgisi.Telefon,
            Email = dto.MüşteriBilgisi.Email,
            KimlikNo = dto.MüşteriBilgisi.KimlikNo
        };
        existingRecord.CihazIMEI = dto.CihazIMEI;
        existingRecord.ArızaAçıklaması = dto.ArızaAçıklaması;
        existingRecord.İşlemPersoneli = dto.İşlemPersoneli;
        existingRecord.ÜcretTeklifi = dto.ÜcretTeklifi;

        await _servisRepository.UpdateAsync(id, existingRecord);
        return existingRecord;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var existingRecord = await _servisRepository.GetByIdAsync(id);
        if (existingRecord == null)
        {
            return false;
        }

        return await _servisRepository.DeleteAsync(id);
    }

    public async Task<bool> UpdateStatusAsync(string id, string newDurum)
    {
        var servisKaydi = await _servisRepository.GetByIdAsync(id);
        if (servisKaydi == null)
        {
            return false;
        }

        servisKaydi.Durum = newDurum;

        if (newDurum == "Tamam")
        {
            servisKaydi.TamamlanmaTarihi = DateTime.UtcNow;
        }

        var result = await _servisRepository.UpdateAsync(id, servisKaydi);

        return result;
    }

    public async Task<bool> ApproveServiceAsync(string id)
    {
        var servisKaydi = await _servisRepository.GetByIdAsync(id);
        if (servisKaydi == null)
        {
            return false;
        }

        servisKaydi.OnaylandıMı = true;

        return await _servisRepository.UpdateAsync(id, servisKaydi);
    }

    public async Task<IEnumerable<ServisIslem>> GetServiceOperationsAsync(string servisKayitId)
    {
        return await _servisIslemRepository.GetByServisKayitIdAsync(servisKayitId);
    }

    public async Task<IEnumerable<ServisIslem>> GetAllServiceOperationsAsync()
    {
        return await _servisIslemRepository.GetAllAsync();
    }

    public async Task<ServisIslem> AddOperationAsync(ServisIslemCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        if (string.IsNullOrEmpty(tenantId))
        {
            throw new UnauthorizedAccessException("Tenant ID not found");
        }

        // Yedek parça seçilmişse stok kontrolü ve güncelleme
        if (!string.IsNullOrEmpty(dto.YedekParcaId))
        {
            // Yedek parçanın varlığını ve stok durumunu kontrol et
            var yedekParca = await _yedekParcaService.GetByIdAsync(dto.YedekParcaId);
            if (yedekParca == null)
            {
                throw new InvalidOperationException("Seçilen yedek parça bulunamadı");
            }

            // Stok yetersizse hata fırlat (UpdateStokAsync içinde kontrol edilir)
            // Stok azaltma işlemi (-1 adet)
            await _yedekParcaService.UpdateStokAsync(dto.YedekParcaId, -1);
        }

        var servisIslem = new ServisIslem
        {
            TenantId = tenantId,
            ServisKayıtID = dto.ServisKayıtID,
            İşlemTarihi = DateTime.UtcNow,
            Açıklama = dto.Açıklama,
            KullanılanYedekParça = dto.KullanılanYedekParça,
            YedekParcaId = dto.YedekParcaId,
            İşlemTipi = dto.İşlemTipi,
            Maliyet = dto.Maliyet
        };

        return await _servisIslemRepository.CreateAsync(servisIslem);
    }
}
