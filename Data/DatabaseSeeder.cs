using MongoDB.Driver;
using MTYS.API.Models;

namespace MTYS.API.Data;

public class DatabaseSeeder
{
    private readonly IMongoDbContext _context;
    private readonly ILogger<DatabaseSeeder>? _logger;

    public DatabaseSeeder(IMongoDbContext context, ILogger<DatabaseSeeder>? logger = null)
    {
        _context = context;
        _logger = logger;
    }

    public async Task SeedAsync()
    {
        _logger?.LogInformation("Starting database seeding...");

        // Check if data already exists
        var tenantsCollection = _context.GetCollection<Tenant>("tenants");
        var existingTenantCount = await tenantsCollection.CountDocumentsAsync(FilterDefinition<Tenant>.Empty);
        
        if (existingTenantCount > 0)
        {
            _logger?.LogInformation("Database already contains data. Skipping seed.");
            return;
        }

        // Seed tenants
        var tenants = await SeedTenantsAsync();
        _logger?.LogInformation($"Seeded {tenants.Count} tenants");

        // Seed users for each tenant
        var users = await SeedUsersAsync(tenants);
        _logger?.LogInformation($"Seeded {users.Count} users");

        // Seed inventory for each tenant
        var inventoryItems = await SeedEnvanterAsync(tenants);
        _logger?.LogInformation($"Seeded {inventoryItems.Count} inventory items");

        // Seed second-hand transactions
        var transactions = await SeedIkinciElIslemlerAsync(tenants, inventoryItems);
        _logger?.LogInformation($"Seeded {transactions.Count} second-hand transactions");

        // Seed service records
        var serviceRecords = await SeedServisKayitlariAsync(tenants, inventoryItems);
        _logger?.LogInformation($"Seeded {serviceRecords.Count} service records");

        // Seed service operations
        var operations = await SeedServisIslemleriAsync(tenants, serviceRecords);
        _logger?.LogInformation($"Seeded {operations.Count} service operations");

        _logger?.LogInformation("Database seeding completed successfully");
    }

    private async Task<List<Tenant>> SeedTenantsAsync()
    {
        var collection = _context.GetCollection<Tenant>("tenants");
        
        var tenants = new List<Tenant>
        {
            new Tenant
            {
                FirmaAdı = "TechMobile İstanbul",
                AbonelikTipi = "Premium",
                AktifMi = true,
                BaşlangıçTarihi = DateTime.UtcNow.AddMonths(-6),
                BitisTarihi = DateTime.UtcNow.AddDays(7), // 7 gün sonra bitiyor (test için)
                FaturaAdresi = "Kadıköy, İstanbul",
                VergiNo = "1234567890"
            },
            new Tenant
            {
                FirmaAdı = "Ankara Telefon Merkezi",
                AbonelikTipi = "Basic",
                AktifMi = true,
                BaşlangıçTarihi = DateTime.UtcNow.AddMonths(-3),
                BitisTarihi = DateTime.UtcNow.AddMonths(3), // 3 ay sonra bitiyor
                FaturaAdresi = "Çankaya, Ankara",
                VergiNo = "0987654321"
            },
            new Tenant
            {
                FirmaAdı = "İzmir Mobile Service",
                AbonelikTipi = "Enterprise",
                AktifMi = true,
                BaşlangıçTarihi = DateTime.UtcNow.AddYears(-1),
                BitisTarihi = DateTime.UtcNow.AddMonths(6), // 6 ay sonra bitiyor
                FaturaAdresi = "Konak, İzmir",
                VergiNo = "5555555555"
            }
        };

        await collection.InsertManyAsync(tenants);
        return tenants;
    }

    private async Task<List<Kullanici>> SeedUsersAsync(List<Tenant> tenants)
    {
        var collection = _context.GetCollection<Kullanici>("kullanicilar");
        var users = new List<Kullanici>();

        foreach (var tenant in tenants)
        {
            // Admin user
            users.Add(new Kullanici
            {
                TenantId = tenant.Id,
                Ad = "Admin",
                Soyad = tenant.FirmaAdı.Split(' ')[0],
                Email = $"admin@{tenant.FirmaAdı.ToLower().Replace(" ", "")}.com",
                Şifre = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                Rol = "Admin",
                OlusturmaTarihi = DateTime.UtcNow
            });

            // Staff user
            users.Add(new Kullanici
            {
                TenantId = tenant.Id,
                Ad = "Personel",
                Soyad = tenant.FirmaAdı.Split(' ')[0],
                Email = $"personel@{tenant.FirmaAdı.ToLower().Replace(" ", "")}.com",
                Şifre = BCrypt.Net.BCrypt.HashPassword("Personel123!"),
                Rol = "Personel",
                OlusturmaTarihi = DateTime.UtcNow
            });
        }

        await collection.InsertManyAsync(users);
        return users;
    }

    private async Task<List<Envanter>> SeedEnvanterAsync(List<Tenant> tenants)
    {
        var collection = _context.GetCollection<Envanter>("envanter");
        var inventoryItems = new List<Envanter>();

        var brands = new[] { "Apple", "Samsung", "Xiaomi", "Huawei", "Oppo" };
        var models = new Dictionary<string, string[]>
        {
            ["Apple"] = new[] { "iPhone 14 Pro", "iPhone 13", "iPhone 12", "iPhone SE" },
            ["Samsung"] = new[] { "Galaxy S23", "Galaxy A54", "Galaxy M34", "Galaxy Z Flip5" },
            ["Xiaomi"] = new[] { "Redmi Note 12", "Mi 13", "Poco X5", "Redmi 12" },
            ["Huawei"] = new[] { "P60 Pro", "Nova 11", "Mate 50", "P50" },
            ["Oppo"] = new[] { "Reno 10", "A78", "Find X6", "A98" }
        };

        var random = new Random(42); // Fixed seed for reproducibility

        foreach (var tenant in tenants)
        {
            // Generate 15-20 inventory items per tenant
            var itemCount = random.Next(15, 21);
            
            for (int i = 0; i < itemCount; i++)
            {
                var brand = brands[random.Next(brands.Length)];
                var model = models[brand][random.Next(models[brand].Length)];
                var durum = random.Next(100) < 60 ? "Sıfır" : "2. El";
                var kategori = random.Next(100) < 70 ? "Satım Stok" : "Alım";
                
                var basePrice = random.Next(3000, 25000);
                var alisFiyati = durum == "Sıfır" ? basePrice : basePrice * 0.6m;
                var satisFiyati = alisFiyati * (durum == "Sıfır" ? 1.3m : 1.4m);

                inventoryItems.Add(new Envanter
                {
                    TenantId = tenant.Id,
                    Marka = brand,
                    Model = model,
                    IMEI = GenerateIMEI(random),
                    Durum = durum,
                    Kategori = kategori,
                    AlışFiyatı = Math.Round(alisFiyati, 2),
                    SatışFiyatı = Math.Round(satisFiyati, 2),
                    StokAdedi = random.Next(1, 6),
                    OlusturmaTarihi = DateTime.UtcNow.AddDays(-random.Next(1, 180))
                });
            }
        }

        await collection.InsertManyAsync(inventoryItems);
        return inventoryItems;
    }

    private async Task<List<IkinciElIslem>> SeedIkinciElIslemlerAsync(List<Tenant> tenants, List<Envanter> inventoryItems)
    {
        var collection = _context.GetCollection<IkinciElIslem>("ikinciElIslemler");
        var transactions = new List<IkinciElIslem>();
        var random = new Random(42);

        foreach (var tenant in tenants)
        {
            var tenantInventory = inventoryItems.Where(e => e.TenantId == tenant.Id && e.Durum == "2. El").ToList();
            
            // Create 10-15 transactions per tenant
            var transactionCount = Math.Min(random.Next(10, 16), tenantInventory.Count);
            
            for (int i = 0; i < transactionCount; i++)
            {
                var item = tenantInventory[random.Next(tenantInventory.Count)];
                var islemTipi = random.Next(100) < 50 ? "Alım" : "Satım";
                var islemTarihi = DateTime.UtcNow.AddDays(-random.Next(1, 150));

                transactions.Add(new IkinciElIslem
                {
                    TenantId = tenant.Id,
                    İşlemTipi = islemTipi,
                    ÜrünID = item.Id,
                    MüşteriBilgisi = new MusteriBilgi
                    {
                        AdSoyad = GenerateCustomerName(random),
                        Telefon = GeneratePhoneNumber(random),
                        Email = GenerateEmail(random),
                        KimlikNo = GenerateKimlikNo(random)
                    },
                    İşlemTarihi = islemTarihi,
                    GarantiSüresi = islemTipi == "Satım" ? random.Next(30, 366) : null,
                    Fiyat = islemTipi == "Alım" ? item.AlışFiyatı : item.SatışFiyatı
                });
            }
        }

        await collection.InsertManyAsync(transactions);
        return transactions;
    }

    private async Task<List<ServisKaydi>> SeedServisKayitlariAsync(List<Tenant> tenants, List<Envanter> inventoryItems)
    {
        var collection = _context.GetCollection<ServisKaydi>("servisKayitlari");
        var serviceRecords = new List<ServisKaydi>();
        var random = new Random(42);

        var durumlar = new[] { "Giriş", "Tespit", "Onay", "Tamam", "İade" };
        var arizalar = new[]
        {
            "Ekran kırık",
            "Batarya şişmiş",
            "Şarj olmuyor",
            "Açılmıyor",
            "Kamera çalışmıyor",
            "Ses gelmiyor",
            "Dokunmatik çalışmıyor",
            "Su kaçağı",
            "Yazılım sorunu",
            "Arka kapak kırık"
        };

        foreach (var tenant in tenants)
        {
            var tenantInventory = inventoryItems.Where(e => e.TenantId == tenant.Id).ToList();
            
            // Create 12-18 service records per tenant
            var recordCount = random.Next(12, 19);
            
            for (int i = 0; i < recordCount; i++)
            {
                var item = tenantInventory[random.Next(tenantInventory.Count)];
                var durum = durumlar[random.Next(durumlar.Length)];
                var kayitTarihi = DateTime.UtcNow.AddDays(-random.Next(1, 120));
                var onaylandi = durum == "Tamam" || (durum == "Onay" && random.Next(100) < 70);

                serviceRecords.Add(new ServisKaydi
                {
                    TenantId = tenant.Id,
                    MüşteriBilgisi = new MusteriBilgi
                    {
                        AdSoyad = GenerateCustomerName(random),
                        Telefon = GeneratePhoneNumber(random),
                        Email = GenerateEmail(random),
                        KimlikNo = GenerateKimlikNo(random)
                    },
                    CihazIMEI = item.IMEI,
                    ArızaAçıklaması = arizalar[random.Next(arizalar.Length)],
                    KayıtTarihi = kayitTarihi,
                    Durum = durum,
                    İşlemPersoneli = random.Next(100) < 80 ? $"Teknisyen {random.Next(1, 4)}" : null,
                    ÜcretTeklifi = random.Next(100) < 70 ? random.Next(200, 2000) : null,
                    OnaylandıMı = onaylandi,
                    TamamlanmaTarihi = durum == "Tamam" ? kayitTarihi.AddDays(random.Next(1, 15)) : null
                });
            }
        }

        await collection.InsertManyAsync(serviceRecords);
        return serviceRecords;
    }

    private async Task<List<ServisIslem>> SeedServisIslemleriAsync(List<Tenant> tenants, List<ServisKaydi> serviceRecords)
    {
        var collection = _context.GetCollection<ServisIslem>("servisIslemleri");
        var operations = new List<ServisIslem>();
        var random = new Random(42);

        var islemTipleri = new[] { "Parça Değişimi", "Yazılım", "Test" };
        var aciklamalar = new Dictionary<string, string[]>
        {
            ["Parça Değişimi"] = new[] { "Ekran değişimi yapıldı", "Batarya değiştirildi", "Kamera modülü değiştirildi", "Şarj soketi değiştirildi" },
            ["Yazılım"] = new[] { "Yazılım güncellendi", "Factory reset yapıldı", "İşletim sistemi yeniden yüklendi", "Uygulama sorunları giderildi" },
            ["Test"] = new[] { "Cihaz test edildi", "Fonksiyon kontrolü yapıldı", "Kalite kontrol tamamlandı", "Son test başarılı" }
        };

        foreach (var tenant in tenants)
        {
            var tenantServices = serviceRecords.Where(s => s.TenantId == tenant.Id && s.Durum != "Giriş").ToList();
            
            foreach (var service in tenantServices)
            {
                // Each service record gets 1-4 operations
                var operationCount = random.Next(1, 5);
                
                for (int i = 0; i < operationCount; i++)
                {
                    var islemTipi = islemTipleri[random.Next(islemTipleri.Length)];
                    var aciklama = aciklamalar[islemTipi][random.Next(aciklamalar[islemTipi].Length)];
                    var islemTarihi = service.KayıtTarihi.AddDays(random.Next(1, 10));

                    operations.Add(new ServisIslem
                    {
                        TenantId = tenant.Id,
                        ServisKayıtID = service.Id,
                        İşlemTarihi = islemTarihi,
                        Açıklama = aciklama,
                        KullanılanYedekParça = islemTipi == "Parça Değişimi" ? GenerateObjectId() : null,
                        İşlemTipi = islemTipi,
                        Maliyet = islemTipi == "Parça Değişimi" ? random.Next(100, 1500) : random.Next(50, 300)
                    });
                }
            }
        }

        await collection.InsertManyAsync(operations);
        return operations;
    }

    // Helper methods
    private string GenerateIMEI(Random random)
    {
        return string.Join("", Enumerable.Range(0, 15).Select(_ => random.Next(0, 10)));
    }

    private string GenerateCustomerName(Random random)
    {
        var firstNames = new[] { "Ahmet", "Mehmet", "Ayşe", "Fatma", "Ali", "Zeynep", "Mustafa", "Elif", "Hüseyin", "Emine" };
        var lastNames = new[] { "Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Öztürk", "Aydın", "Arslan", "Doğan" };
        return $"{firstNames[random.Next(firstNames.Length)]} {lastNames[random.Next(lastNames.Length)]}";
    }

    private string GeneratePhoneNumber(Random random)
    {
        return $"05{random.Next(10, 60)}{random.Next(1000000, 10000000)}";
    }

    private string GenerateEmail(Random random)
    {
        var domains = new[] { "gmail.com", "hotmail.com", "yahoo.com", "outlook.com" };
        return $"musteri{random.Next(1000, 9999)}@{domains[random.Next(domains.Length)]}";
    }

    private string GenerateKimlikNo(Random random)
    {
        return string.Join("", Enumerable.Range(0, 11).Select(_ => random.Next(0, 10)));
    }

    private string GenerateObjectId()
    {
        return MongoDB.Bson.ObjectId.GenerateNewId().ToString();
    }
}
