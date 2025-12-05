using MongoDB.Driver;
using MTYS.API.Models;

namespace MTYS.API.Data;

public class MongoDbIndexInitializer
{
    private readonly IMongoDbContext _context;

    public MongoDbIndexInitializer(IMongoDbContext context)
    {
        _context = context;
    }

    public async Task InitializeIndexesAsync()
    {
        await CreateTenantIndexesAsync();
        await CreateKullaniciIndexesAsync();
        await CreateEnvanterIndexesAsync();
        await CreateIkinciElIndexesAsync();
        await CreateServisKayitlariIndexesAsync();
        await CreateServisIslemleriIndexesAsync();
        await CreateYedekParcaIndexesAsync();
    }

    private async Task CreateTenantIndexesAsync()
    {
        var collection = _context.GetCollection<Tenant>("tenants");
        
        var firmaAdiIndex = Builders<Tenant>.IndexKeys.Ascending(x => x.FirmaAdı);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<Tenant>(firmaAdiIndex));
    }

    private async Task CreateKullaniciIndexesAsync()
    {
        var collection = _context.GetCollection<Kullanici>("kullanicilar");
        
        // Compound index on tenantId and email with unique constraint
        var tenantEmailIndex = Builders<Kullanici>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.Email);
        var tenantEmailOptions = new CreateIndexOptions { Unique = true };
        await collection.Indexes.CreateOneAsync(
            new CreateIndexModel<Kullanici>(tenantEmailIndex, tenantEmailOptions));
        
        // Index on email for lookups
        var emailIndex = Builders<Kullanici>.IndexKeys.Ascending(x => x.Email);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<Kullanici>(emailIndex));
        
        // Index on tenantId
        var tenantIdIndex = Builders<Kullanici>.IndexKeys.Ascending(x => x.TenantId);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<Kullanici>(tenantIdIndex));
    }

    private async Task CreateEnvanterIndexesAsync()
    {
        var collection = _context.GetCollection<Envanter>("envanter");
        
        // Compound index on tenantId and imei with unique constraint
        var tenantImeiIndex = Builders<Envanter>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.IMEI);
        var tenantImeiOptions = new CreateIndexOptions { Unique = true };
        await collection.Indexes.CreateOneAsync(
            new CreateIndexModel<Envanter>(tenantImeiIndex, tenantImeiOptions));
        
        // Index on tenantId
        var tenantIdIndex = Builders<Envanter>.IndexKeys.Ascending(x => x.TenantId);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<Envanter>(tenantIdIndex));
        
        // Compound index on tenantId and durum for filtering
        var tenantDurumIndex = Builders<Envanter>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.Durum);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<Envanter>(tenantDurumIndex));
        
        // Compound index on tenantId and kategori for filtering
        var tenantKategoriIndex = Builders<Envanter>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.Kategori);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<Envanter>(tenantKategoriIndex));
    }

    private async Task CreateIkinciElIndexesAsync()
    {
        var collection = _context.GetCollection<IkinciElIslem>("ikinciElIslemler");
        
        // Index on tenantId
        var tenantIdIndex = Builders<IkinciElIslem>.IndexKeys.Ascending(x => x.TenantId);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<IkinciElIslem>(tenantIdIndex));
        
        // Compound index on tenantId and islemTarihi (descending for recent first)
        var tenantDateIndex = Builders<IkinciElIslem>.IndexKeys
            .Ascending(x => x.TenantId)
            .Descending(x => x.İşlemTarihi);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<IkinciElIslem>(tenantDateIndex));
        
        // Compound index on tenantId and urunId for lookups
        var tenantUrunIndex = Builders<IkinciElIslem>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.ÜrünID);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<IkinciElIslem>(tenantUrunIndex));
        
        // Compound index on tenantId and islemTipi for filtering
        var tenantIslemTipiIndex = Builders<IkinciElIslem>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.İşlemTipi);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<IkinciElIslem>(tenantIslemTipiIndex));
    }

    private async Task CreateServisKayitlariIndexesAsync()
    {
        var collection = _context.GetCollection<ServisKaydi>("servisKayitlari");
        
        // Index on tenantId
        var tenantIdIndex = Builders<ServisKaydi>.IndexKeys.Ascending(x => x.TenantId);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<ServisKaydi>(tenantIdIndex));
        
        // Compound index on tenantId and durum for status filtering
        var tenantDurumIndex = Builders<ServisKaydi>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.Durum);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<ServisKaydi>(tenantDurumIndex));
        
        // Compound index on tenantId and cihazImei for device lookups
        var tenantImeiIndex = Builders<ServisKaydi>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.CihazIMEI);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<ServisKaydi>(tenantImeiIndex));
        
        // Compound index on tenantId and kayitTarihi (descending for recent first)
        var tenantDateIndex = Builders<ServisKaydi>.IndexKeys
            .Ascending(x => x.TenantId)
            .Descending(x => x.KayıtTarihi);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<ServisKaydi>(tenantDateIndex));
    }

    private async Task CreateServisIslemleriIndexesAsync()
    {
        var collection = _context.GetCollection<ServisIslem>("servisIslemleri");
        
        // Index on tenantId
        var tenantIdIndex = Builders<ServisIslem>.IndexKeys.Ascending(x => x.TenantId);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<ServisIslem>(tenantIdIndex));
        
        // Compound index on tenantId and servisKayitId for retrieving operations by service record
        var tenantServisIndex = Builders<ServisIslem>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.ServisKayıtID);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<ServisIslem>(tenantServisIndex));
        
        // Compound index on tenantId and islemTipi for filtering
        var tenantIslemTipiIndex = Builders<ServisIslem>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.İşlemTipi);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<ServisIslem>(tenantIslemTipiIndex));
    }

    private async Task CreateYedekParcaIndexesAsync()
    {
        var collection = _context.GetCollection<YedekParca>("yedekparcalar");
        
        // Index on tenantId
        var tenantIdIndex = Builders<YedekParca>.IndexKeys.Ascending(x => x.TenantId);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<YedekParca>(tenantIdIndex));
        
        // Compound index on tenantId and kategori for filtering
        var tenantKategoriIndex = Builders<YedekParca>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.Kategori);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<YedekParca>(tenantKategoriIndex));
        
        // Compound index on tenantId and uyumluMarka for filtering
        var tenantMarkaIndex = Builders<YedekParca>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.UyumluMarka);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<YedekParca>(tenantMarkaIndex));
        
        // Compound index on tenantId and stokAdedi for stock filtering
        var tenantStokIndex = Builders<YedekParca>.IndexKeys
            .Ascending(x => x.TenantId)
            .Ascending(x => x.StokAdedi);
        await collection.Indexes.CreateOneAsync(new CreateIndexModel<YedekParca>(tenantStokIndex));
    }
}
