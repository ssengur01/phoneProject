using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;
using MTYS.API.Data;
using MTYS.API.Models;
using MongoDB.Driver;

namespace MTYS.API.Services;

public class ImeiSorgulamaService : IImeiSorgulamaService
{
    private readonly IEnvanterRepository _envanterRepository;
    private readonly IServisRepository _servisRepository;
    private readonly IIkinciElRepository _ikinciElRepository;
    private readonly ISifirIslemRepository _sifirIslemRepository;
    private readonly ICalintiTelefonRepository _calintiTelefonRepository;
    private readonly ITenantContext _tenantContext;
    private readonly IMongoDbContext _mongoDbContext;
    private readonly ILogger<ImeiSorgulamaService> _logger;

    public ImeiSorgulamaService(
        IEnvanterRepository envanterRepository,
        IServisRepository servisRepository,
        IIkinciElRepository ikinciElRepository,
        ISifirIslemRepository sifirIslemRepository,
        ICalintiTelefonRepository calintiTelefonRepository,
        ITenantContext tenantContext,
        IMongoDbContext mongoDbContext,
        ILogger<ImeiSorgulamaService> logger)
    {
        _envanterRepository = envanterRepository;
        _servisRepository = servisRepository;
        _ikinciElRepository = ikinciElRepository;
        _sifirIslemRepository = sifirIslemRepository;
        _calintiTelefonRepository = calintiTelefonRepository;
        _tenantContext = tenantContext;
        _mongoDbContext = mongoDbContext;
        _logger = logger;
    }

    public async Task<ImeiSorgulamaResultDto> SearchImeiAsync(string imei)
    {
        var result = new ImeiSorgulamaResultDto
        {
            IMEI = imei
        };

        // ÖNEMLİ: Önce çalıntı telefon kontrolü yap (TÜM tenant'larda)
        var calintiKayit = await _calintiTelefonRepository.GetByImeiAsync("", imei);
        if (calintiKayit != null)
        {
            result.CalintiTelefon = new ImeiCalintiTelefonDto
            {
                Id = calintiKayit.Id,
                IMEI = calintiKayit.IMEI,
                Marka = calintiKayit.Marka,
                Model = calintiKayit.Model,
                BildirimTarihi = calintiKayit.BildirimTarihi,
                Aciklama = "⚠️ BU CİHAZ ÇALINTI OLARAK BİLDİRİLMİŞTİR!",
                SirketAdi = calintiKayit.FirmaAdı
            };
        }

        _logger.LogInformation("IMEI Search: Searching ALL tenants for IMEI: {IMEI}", imei);

        // Tenant bilgilerini çek (şirket adları için)
        var tenantsCollection = _mongoDbContext.GetCollection<Tenant>("tenants");
        var allTenants = await tenantsCollection.Find(Builders<Tenant>.Filter.Empty).ToListAsync();
        var tenantMap = allTenants.ToDictionary(t => t.Id, t => t.FirmaAdı);
        _logger.LogInformation("IMEI Search: Loaded {Count} tenant names", tenantMap.Count);

        // Envanter'de ara - TÜM TENANT'LARDA
        var envanterCollection = _mongoDbContext.GetCollection<Envanter>("envanter");
        var envanterFilter = Builders<Envanter>.Filter.Regex(x => x.IMEI, new MongoDB.Bson.BsonRegularExpression(imei, "i"));
        var envanterItems = await envanterCollection.Find(envanterFilter).ToListAsync();
        _logger.LogInformation("IMEI Search: Found {Count} Envanter items across all tenants", envanterItems.Count);
        
        var envanterResult = envanterItems
            .Select(e => new ImeiEnvanterDto
            {
                Id = e.Id,
                Marka = e.Marka,
                Model = e.Model,
                StokAdedi = e.StokAdedi,
                AlisFiyati = e.AlışFiyatı,
                SatisFiyati = e.SatışFiyatı,
                TenantId = e.TenantId,
                SirketAdi = tenantMap.ContainsKey(e.TenantId) ? tenantMap[e.TenantId] : "Bilinmeyen Şirket"
            })
            .ToList();

        if (envanterResult.Any())
        {
            result.Envanter = envanterResult;
        }

        // Servis kayıtlarında ara - TÜM TENANT'LARDA
        var servisCollection = _mongoDbContext.GetCollection<ServisKaydi>("servisKayitlari");
        var servisFilter = Builders<ServisKaydi>.Filter.Regex(x => x.CihazIMEI, new MongoDB.Bson.BsonRegularExpression(imei, "i"));
        var servisItems = await servisCollection.Find(servisFilter).ToListAsync();
        _logger.LogInformation("IMEI Search: Found {Count} Servis items across all tenants", servisItems.Count);
        
        var servisResult = servisItems
            .Select(s => new ImeiServisDto
            {
                Id = s.Id,
                MusteriAdi = s.MüşteriBilgisi?.AdSoyad ?? "",
                Telefon = s.MüşteriBilgisi?.Telefon ?? "",
                Ariza = s.ArızaAçıklaması,
                Durum = s.Durum,
                KayitTarihi = s.KayıtTarihi,
                TenantId = s.TenantId,
                SirketAdi = tenantMap.ContainsKey(s.TenantId) ? tenantMap[s.TenantId] : "Bilinmeyen Şirket"
            })
            .ToList();

        if (servisResult.Any())
        {
            result.ServisKayitlari = servisResult;
        }

        // İkinci el işlemlerde ara - TÜM TENANT'LARDA
        var ikinciElCollection = _mongoDbContext.GetCollection<IkinciElIslem>("ikinciElIslemler");
        var ikinciElFilter = Builders<IkinciElIslem>.Filter.Regex(x => x.IMEI, new MongoDB.Bson.BsonRegularExpression(imei, "i"));
        var ikinciElItems = await ikinciElCollection.Find(ikinciElFilter).ToListAsync();
        _logger.LogInformation("IMEI Search: Found {Count} IkinciEl items across all tenants", ikinciElItems.Count);
        
        var ikinciElResult = ikinciElItems
            .Select(i => new ImeiIkinciElDto
            {
                Id = i.Id,
                IslemTipi = i.İşlemTipi,
                MusteriAdi = i.MüşteriBilgisi?.AdSoyad ?? "",
                Telefon = i.MüşteriBilgisi?.Telefon ?? "",
                Fiyat = i.Fiyat,
                IslemTarihi = i.İşlemTarihi,
                TenantId = i.TenantId,
                SirketAdi = tenantMap.ContainsKey(i.TenantId) ? tenantMap[i.TenantId] : "Bilinmeyen Şirket"
            })
            .ToList();

        if (ikinciElResult.Any())
        {
            result.IkinciElIslemler = ikinciElResult;
        }

        // Sıfır işlemlerde ara - TÜM TENANT'LARDA
        var sifirCollection = _mongoDbContext.GetCollection<SifirIslem>("sifirislem");
        var sifirFilter = Builders<SifirIslem>.Filter.Regex(x => x.IMEI, new MongoDB.Bson.BsonRegularExpression(imei, "i"));
        var sifirItems = await sifirCollection.Find(sifirFilter).ToListAsync();
        _logger.LogInformation("IMEI Search: Found {Count} Sifir items across all tenants", sifirItems.Count);
        
        var sifirResult = sifirItems
            .Select(s => new ImeiSifirIslemDto
            {
                Id = s.Id ?? "",
                IslemTipi = s.Durum,
                MusteriAdi = $"{s.Marka} {s.Model}",
                Telefon = s.Tedarikci,
                Fiyat = s.AlisFiyati,
                IslemTarihi = s.AlisTarihi,
                TenantId = s.TenantId,
                SirketAdi = tenantMap.ContainsKey(s.TenantId) ? tenantMap[s.TenantId] : "Bilinmeyen Şirket"
            })
            .ToList();

        if (sifirResult.Any())
        {
            result.SifirIslemler = sifirResult;
        }

        result.ToplamKayit = 
            (result.Envanter?.Count ?? 0) +
            (result.ServisKayitlari?.Count ?? 0) +
            (result.IkinciElIslemler?.Count ?? 0) +
            (result.SifirIslemler?.Count ?? 0);

        _logger.LogInformation("IMEI Search: Total results: {Total} (Envanter: {Envanter}, Servis: {Servis}, IkinciEl: {IkinciEl}, Sifir: {Sifir})",
            result.ToplamKayit,
            result.Envanter?.Count ?? 0,
            result.ServisKayitlari?.Count ?? 0,
            result.IkinciElIslemler?.Count ?? 0,
            result.SifirIslemler?.Count ?? 0);

        return result;
    }

    public async Task<ImeiListResultDto> GetAllImeisAsync(int page, int pageSize)
    {
        _logger.LogInformation("GetAllImeisAsync: Listing ALL IMEIs across all tenants");
        var allImeis = new List<ImeiKayitDto>();

        // Envanter'den IMEI'leri al - TÜM TENANT'LARDA
        var envanterCollection = _mongoDbContext.GetCollection<Envanter>("envanter");
        var envanterFilter = Builders<Envanter>.Filter.Ne(x => x.IMEI, null) & Builders<Envanter>.Filter.Ne(x => x.IMEI, "");
        var envanterItems = await envanterCollection.Find(envanterFilter).ToListAsync();
        
        foreach (var item in envanterItems)
        {
            allImeis.Add(new ImeiKayitDto
            {
                IMEI = item.IMEI!,
                Kaynak = "Envanter",
                UrunBilgisi = $"{item.Marka} {item.Model}",
                Tarih = DateTime.UtcNow // Envanter'de tarih yok, şimdiyi kullan
            });
        }

        // Servis kayıtlarından IMEI'leri al - TÜM TENANT'LARDA
        var servisCollection = _mongoDbContext.GetCollection<ServisKaydi>("servisKayitlari");
        var servisFilter = Builders<ServisKaydi>.Filter.Ne(x => x.CihazIMEI, null) & Builders<ServisKaydi>.Filter.Ne(x => x.CihazIMEI, "");
        var servisItems = await servisCollection.Find(servisFilter).ToListAsync();
        
        foreach (var item in servisItems)
        {
            allImeis.Add(new ImeiKayitDto
            {
                IMEI = item.CihazIMEI!,
                Kaynak = "Servis",
                UrunBilgisi = $"{item.MüşteriBilgisi?.AdSoyad} - {item.ArızaAçıklaması}",
                Tarih = item.KayıtTarihi
            });
        }

        // İkinci el işlemlerden IMEI'leri al - TÜM TENANT'LARDA
        var ikinciElCollection = _mongoDbContext.GetCollection<IkinciElIslem>("ikinciElIslemler");
        var ikinciElFilter = Builders<IkinciElIslem>.Filter.Ne(x => x.IMEI, null) & Builders<IkinciElIslem>.Filter.Ne(x => x.IMEI, "");
        var ikinciElItems = await ikinciElCollection.Find(ikinciElFilter).ToListAsync();
        
        foreach (var item in ikinciElItems)
        {
            allImeis.Add(new ImeiKayitDto
            {
                IMEI = item.IMEI!,
                Kaynak = $"İkinci El - {item.İşlemTipi}",
                UrunBilgisi = item.MüşteriBilgisi?.AdSoyad ?? "",
                Tarih = item.İşlemTarihi
            });
        }

        // Sıfır işlemlerden IMEI'leri al - TÜM TENANT'LARDA
        var sifirCollection = _mongoDbContext.GetCollection<SifirIslem>("sifirislem");
        var sifirFilter = Builders<SifirIslem>.Filter.Ne(x => x.IMEI, null) & Builders<SifirIslem>.Filter.Ne(x => x.IMEI, "");
        var sifirItems = await sifirCollection.Find(sifirFilter).ToListAsync();
        
        foreach (var item in sifirItems)
        {
            allImeis.Add(new ImeiKayitDto
            {
                IMEI = item.IMEI!,
                Kaynak = $"Sıfır - {item.Durum}",
                UrunBilgisi = $"{item.Marka} {item.Model}",
                Tarih = item.AlisTarihi
            });
        }

        _logger.LogInformation("GetAllImeisAsync: Found {Total} IMEIs across all tenants", allImeis.Count);

        // Tarihe göre sırala (en yeni önce)
        allImeis = allImeis.OrderByDescending(i => i.Tarih).ToList();

        var totalCount = allImeis.Count;
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        // Sayfalama uygula
        var pagedImeis = allImeis
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        return new ImeiListResultDto
        {
            ImeiKayitlari = pagedImeis,
            ToplamKayit = totalCount,
            Sayfa = page,
            SayfaBoyutu = pageSize,
            ToplamSayfa = totalPages
        };
    }
}
