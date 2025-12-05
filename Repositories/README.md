# Repository Layer Implementation

This folder contains the repository layer implementation with automatic tenant filtering.

## Base Repository

- **IRepository<T>**: Generic repository interface with CRUD operations
- **TenantRepository<T>**: Base class that automatically filters all queries by TenantId from the current context

## Specific Repositories

### Tenant Repository
- **ITenantRepository** / **TenantRepositoryImpl**: Manages Tenant entities (no tenant filtering as this is the tenant table itself)

### User Repository
- **IKullaniciRepository** / **KullaniciRepository**: Manages user entities with tenant filtering
  - `FindByEmailAsync(string email)`: Find user by email within the current tenant

### Inventory Repository
- **IEnvanterRepository** / **EnvanterRepository**: Manages inventory items with tenant filtering
  - `GetByIMEIAsync(string imei)`: Find inventory item by IMEI within the current tenant
  - `GetByDurumAsync(string durum)`: Filter inventory by condition (Sıfır/2. El)

### Second-Hand Transaction Repository
- **IIkinciElRepository** / **IkinciElRepository**: Manages second-hand transactions with tenant filtering
  - `GetByIslemTipiAsync(string islemTipi)`: Filter transactions by type (Alım/Satım)

### Service Record Repository
- **IServisRepository** / **ServisRepository**: Manages service records with tenant filtering
  - `GetByDurumAsync(string durum)`: Filter service records by status

### Service Operation Repository
- **IServisIslemRepository** / **ServisIslemRepository**: Manages service operations with tenant filtering
  - `GetByServisKayitIdAsync(string servisKayitId)`: Get all operations for a specific service record

## MongoDB Indexes

The **MongoDbIndexInitializer** class creates the following indexes:

### Kullanicilar Collection
- Compound unique index: (tenantId, email)
- Index: email
- Index: tenantId

### Envanter Collection
- Compound unique index: (tenantId, imei)
- Index: tenantId
- Compound index: (tenantId, durum)
- Compound index: (tenantId, kategori)

### IkinciElIslemler Collection
- Index: tenantId
- Compound index: (tenantId, islemTarihi DESC)
- Compound index: (tenantId, urunId)
- Compound index: (tenantId, islemTipi)

### ServisKayitlari Collection
- Index: tenantId
- Compound index: (tenantId, durum)
- Compound index: (tenantId, cihazImei)
- Compound index: (tenantId, kayitTarihi DESC)

### ServisIslemleri Collection
- Index: tenantId
- Compound index: (tenantId, servisKayitId)
- Compound index: (tenantId, islemTipi)

## Dependency Injection Setup

To use these repositories, register them in Program.cs:

```csharp
// Register repositories
builder.Services.AddScoped<ITenantRepository, TenantRepositoryImpl>();
builder.Services.AddScoped<IKullaniciRepository, KullaniciRepository>();
builder.Services.AddScoped<IEnvanterRepository, EnvanterRepository>();
builder.Services.AddScoped<IIkinciElRepository, IkinciElRepository>();
builder.Services.AddScoped<IServisRepository, ServisRepository>();
builder.Services.AddScoped<IServisIslemRepository, ServisIslemRepository>();

// Initialize indexes on startup
var indexInitializer = app.Services.GetRequiredService<MongoDbIndexInitializer>();
await indexInitializer.InitializeIndexesAsync();
```

## Usage Example

```csharp
public class EnvanterService
{
    private readonly IEnvanterRepository _repository;
    
    public EnvanterService(IEnvanterRepository repository)
    {
        _repository = repository;
    }
    
    public async Task<IEnumerable<Envanter>> GetAllAsync()
    {
        // Automatically filtered by current tenant
        return await _repository.GetAllAsync();
    }
    
    public async Task<Envanter?> GetByIMEIAsync(string imei)
    {
        // Automatically filtered by current tenant
        return await _repository.GetByIMEIAsync(imei);
    }
}
```

## Security Notes

- All repositories extending `TenantRepository<T>` automatically filter queries by the current tenant's ID
- The TenantId is extracted from the `ITenantContext` service, which reads it from the HTTP context
- Attempting to access data without a valid TenantId will throw an `UnauthorizedAccessException`
- The `TenantRepositoryImpl` does not apply tenant filtering since it manages the tenant entities themselves
