# Design Document

## Overview

Mobil Ticaret Yönetim Sistemi (MTYS), multi-tenant SaaS mimarisi ile tasarlanmış bir cep telefonu alım-satım ve teknik servis yönetim platformudur. Sistem, C# .NET Core API backend, MongoDB veritabanı ve modern web SPA frontend'den oluşur. Her kiracının verileri TenantId bazlı izolasyon ile güvenli bir şekilde ayrıştırılır.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WebUI[Web SPA Frontend]
    end
    
    subgraph "API Layer"
        Gateway[API Gateway]
        Auth[Authentication Service]
        TenantMW[Tenant Middleware]
        
        subgraph "Controllers"
            EnvanterCtrl[Envanter Controller]
            IkinciElCtrl[İkinci El Controller]
            ServisCtrl[Servis Controller]
            TenantCtrl[Tenant Controller]
            ReportCtrl[Report Controller]
        end
    end
    
    subgraph "Business Layer"
        EnvanterSvc[Envanter Service]
        IkinciElSvc[İkinci El Service]
        ServisSvc[Servis Service]
        TenantSvc[Tenant Service]
        NotificationSvc[Notification Service]
    end
    
    subgraph "Data Layer"
        EnvanterRepo[Envanter Repository]
        IkinciElRepo[İkinci El Repository]
        ServisRepo[Servis Repository]
        TenantRepo[Tenant Repository]
        UserRepo[User Repository]
    end
    
    subgraph "Database"
        MongoDB[(MongoDB)]
    end
    
    WebUI --> Gateway
    Gateway --> Auth
    Auth --> TenantMW
    TenantMW --> EnvanterCtrl
    TenantMW --> IkinciElCtrl
    TenantMW --> ServisCtrl
    TenantMW --> TenantCtrl
    TenantMW --> ReportCtrl
    
    EnvanterCtrl --> EnvanterSvc
    IkinciElCtrl --> IkinciElSvc
    ServisCtrl --> ServisSvc
    TenantCtrl --> TenantSvc
    
    EnvanterSvc --> EnvanterRepo
    IkinciElSvc --> IkinciElRepo
    ServisSvc --> ServisRepo
    ServisSvc --> NotificationSvc
    TenantSvc --> TenantRepo
    Auth --> UserRepo
    
    EnvanterRepo --> MongoDB
    IkinciElRepo --> MongoDB
    ServisRepo --> MongoDB
    TenantRepo --> MongoDB
    UserRepo --> MongoDB
```

### Multi-Tenant Architecture Pattern

MTYS, **Shared Database with Discriminator Column** pattern kullanır:
- Tüm kiracılar aynı MongoDB instance'ını paylaşır
- Her collection'da TenantId discriminator field bulunur
- Middleware seviyesinde otomatik tenant filtering uygulanır
- Veri izolasyonu application layer'da enforce edilir

### Technology Stack

**Backend:**
- Framework: ASP.NET Core 8.0 Web API
- Language: C# 12
- Authentication: JWT Bearer Tokens
- Password Hashing: BCrypt.Net
- MongoDB Driver: MongoDB.Driver 2.x

**Database:**
- MongoDB 7.0+
- Indexes: TenantId, IMEI, Email fields

**Frontend:**
- Framework: React 18+ / Vue 3+ (SPA)
- State Management: Redux/Pinia
- HTTP Client: Axios
- UI Components: Material-UI / Ant Design

## Components and Interfaces

### 1. Authentication & Authorization

#### JWT Token Structure
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "tenantId": "tenant_123",
  "role": "Admin",
  "exp": 1234567890,
  "iat": 1234567890
}
```

#### Authentication Flow
```mermaid
sequenceDiagram
    participant Client
    participant AuthController
    participant UserRepository
    participant JwtService
    participant TenantRepository
    
    Client->>AuthController: POST /api/auth/login {email, password}
    AuthController->>UserRepository: FindByEmail(email)
    UserRepository-->>AuthController: User
    AuthController->>AuthController: VerifyPassword(password, hashedPassword)
    AuthController->>TenantRepository: GetTenant(user.TenantId)
    TenantRepository-->>AuthController: Tenant
    AuthController->>AuthController: Check Tenant.AktifMi
    AuthController->>JwtService: GenerateToken(user, tenantId, role)
    JwtService-->>AuthController: JWT Token
    AuthController-->>Client: {token, user, tenant}
```

#### IAuthService Interface
```csharp
public interface IAuthService
{
    Task<AuthResponse> LoginAsync(LoginRequest request);
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<bool> ValidateTokenAsync(string token);
    Task<User> GetCurrentUserAsync(string userId);
}
```

### 2. Tenant Middleware

#### TenantMiddleware Implementation Strategy

```csharp
public class TenantMiddleware
{
    private readonly RequestDelegate _next;
    
    public async Task InvokeAsync(HttpContext context, ITenantService tenantService)
    {
        // Extract JWT token
        var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
        
        if (token != null)
        {
            // Decode and extract TenantId from JWT
            var tenantId = ExtractTenantIdFromToken(token);
            
            // Validate tenant is active
            var tenant = await tenantService.GetTenantAsync(tenantId);
            if (tenant == null || !tenant.AktifMi)
            {
                context.Response.StatusCode = 403;
                return;
            }
            
            // Attach TenantId to HttpContext
            context.Items["TenantId"] = tenantId;
            context.Items["Tenant"] = tenant;
        }
        
        await _next(context);
    }
}
```

#### ITenantContext Interface
```csharp
public interface ITenantContext
{
    string GetTenantId();
    Tenant GetTenant();
    bool HasTenantAccess();
}
```

### 3. Base Repository Pattern

#### IRepository<T> Interface
```csharp
public interface IRepository<T> where T : IEntity
{
    Task<T> GetByIdAsync(string id);
    Task<IEnumerable<T>> GetAllAsync();
    Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate);
    Task<T> CreateAsync(T entity);
    Task<bool> UpdateAsync(string id, T entity);
    Task<bool> DeleteAsync(string id);
}
```

#### TenantRepository Base Class
```csharp
public abstract class TenantRepository<T> : IRepository<T> where T : ITenantEntity
{
    protected readonly IMongoCollection<T> _collection;
    protected readonly ITenantContext _tenantContext;
    
    // All queries automatically filter by TenantId
    protected FilterDefinition<T> TenantFilter()
    {
        return Builders<T>.Filter.Eq(x => x.TenantId, _tenantContext.GetTenantId());
    }
    
    public virtual async Task<IEnumerable<T>> GetAllAsync()
    {
        return await _collection.Find(TenantFilter()).ToListAsync();
    }
    
    // Other CRUD methods with automatic tenant filtering
}
```

### 4. Service Layer

#### IEnvanterService Interface
```csharp
public interface IEnvanterService
{
    Task<IEnumerable<Envanter>> GetAllAsync();
    Task<IEnumerable<Envanter>> GetByDurumAsync(string durum);
    Task<IEnumerable<Envanter>> GetByKategoriAsync(string kategori);
    Task<Envanter> GetByIdAsync(string id);
    Task<Envanter> GetByIMEIAsync(string imei);
    Task<Envanter> CreateAsync(EnvanterCreateDto dto);
    Task<bool> UpdateAsync(string id, EnvanterUpdateDto dto);
    Task<bool> DeleteAsync(string id);
    Task<decimal> CalculateTotalInventoryValueAsync();
}
```

#### IServisService Interface
```csharp
public interface IServisService
{
    Task<IEnumerable<ServisKaydi>> GetAllAsync();
    Task<IEnumerable<ServisKaydi>> GetByDurumAsync(string durum);
    Task<ServisKaydi> GetByIdAsync(string id);
    Task<ServisKaydi> CreateAsync(ServisKaydiCreateDto dto);
    Task<bool> UpdateStatusAsync(string id, string newDurum);
    Task<bool> ApproveServiceAsync(string id);
    Task<IEnumerable<ServisIslem>> GetServiceOperationsAsync(string servisKayitId);
    Task<ServisIslem> AddOperationAsync(ServisIslemCreateDto dto);
    Task SendStatusNotificationAsync(string servisKayitId);
}
```

#### IIkinciElService Interface
```csharp
public interface IIkinciElService
{
    Task<IEnumerable<IkinciElIslem>> GetAllAsync();
    Task<IEnumerable<IkinciElIslem>> GetByIslemTipiAsync(string islemTipi);
    Task<IkinciElIslem> GetByIdAsync(string id);
    Task<IkinciElIslem> CreatePurchaseAsync(IkinciElAlimDto dto);
    Task<IkinciElIslem> CreateSaleAsync(IkinciElSatisDto dto);
    Task<int> GetRemainingWarrantyDaysAsync(string islemId);
}
```

### 5. Controller Layer

#### BaseController
```csharp
[ApiController]
[Authorize]
[Route("api/[controller]")]
public abstract class BaseController : ControllerBase
{
    protected string GetTenantId()
    {
        return HttpContext.Items["TenantId"]?.ToString();
    }
    
    protected Tenant GetTenant()
    {
        return HttpContext.Items["Tenant"] as Tenant;
    }
    
    protected string GetUserId()
    {
        return User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    }
    
    protected string GetUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value;
    }
}
```

#### API Endpoints Structure

**Envanter Endpoints:**
- GET /api/envanter - List all inventory
- GET /api/envanter/{id} - Get by ID
- GET /api/envanter/imei/{imei} - Get by IMEI
- GET /api/envanter/durum/{durum} - Filter by condition
- POST /api/envanter - Create new item
- PUT /api/envanter/{id} - Update item
- DELETE /api/envanter/{id} - Delete item

**İkinci El Endpoints:**
- GET /api/ikinciel - List all transactions
- GET /api/ikinciel/{id} - Get by ID
- GET /api/ikinciel/tip/{tip} - Filter by type (Alım/Satım)
- POST /api/ikinciel/alim - Record purchase
- POST /api/ikinciel/satis - Record sale
- GET /api/ikinciel/{id}/garanti - Get warranty info

**Servis Endpoints:**
- GET /api/servis - List all service records
- GET /api/servis/{id} - Get by ID
- GET /api/servis/durum/{durum} - Filter by status
- POST /api/servis - Create service record
- PUT /api/servis/{id}/durum - Update status
- PUT /api/servis/{id}/onayla - Approve service
- GET /api/servis/{id}/islemler - Get operations
- POST /api/servis/{id}/islemler - Add operation

**Report Endpoints:**
- GET /api/reports/revenue?start={date}&end={date} - Revenue report
- GET /api/reports/inventory-value - Total inventory value
- GET /api/reports/top-repairs - Most repaired devices

**Tenant Endpoints:**
- GET /api/tenants/current - Get current tenant info
- PUT /api/tenants/current - Update tenant info (Admin only)

## Data Models

### MongoDB Collections

#### 1. Tenants Collection
```csharp
public class Tenant
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; }
    
    [BsonElement("firmaAdi")]
    public string FirmaAdı { get; set; }
    
    [BsonElement("abonelikTipi")]
    public string AbonelikTipi { get; set; } // "Basic", "Premium", "Enterprise"
    
    [BsonElement("aktifMi")]
    public bool AktifMi { get; set; }
    
    [BsonElement("baslangicTarihi")]
    public DateTime BaşlangıçTarihi { get; set; }
    
    [BsonElement("faturaAdresi")]
    public string FaturaAdresi { get; set; }
    
    [BsonElement("vergiNo")]
    public string VergiNo { get; set; }
}
```

#### 2. Kullanıcılar Collection
```csharp
public class Kullanici : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; }
    
    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; }
    
    [BsonElement("ad")]
    public string Ad { get; set; }
    
    [BsonElement("soyad")]
    public string Soyad { get; set; }
    
    [BsonElement("email")]
    public string Email { get; set; }
    
    [BsonElement("sifre")]
    public string Şifre { get; set; } // BCrypt hashed
    
    [BsonElement("rol")]
    public string Rol { get; set; } // "Admin", "Personel"
    
    [BsonElement("olusturmaTarihi")]
    public DateTime OlusturmaTarihi { get; set; }
}
```

#### 3. Envanter Collection
```csharp
public class Envanter : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; }
    
    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; }
    
    [BsonElement("marka")]
    public string Marka { get; set; }
    
    [BsonElement("model")]
    public string Model { get; set; }
    
    [BsonElement("imei")]
    public string IMEI { get; set; }
    
    [BsonElement("durum")]
    public string Durum { get; set; } // "Sıfır", "2. El"
    
    [BsonElement("kategori")]
    public string Kategori { get; set; } // "Alım", "Satım Stok"
    
    [BsonElement("alisFiyati")]
    public decimal AlışFiyatı { get; set; }
    
    [BsonElement("satisFiyati")]
    public decimal SatışFiyatı { get; set; }
    
    [BsonElement("stokAdedi")]
    public int StokAdedi { get; set; }
    
    [BsonElement("olusturmaTarihi")]
    public DateTime OlusturmaTarihi { get; set; }
}
```

#### 4. İkinciElİşlemler Collection
```csharp
public class IkinciElIslem : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; }
    
    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; }
    
    [BsonElement("islemTipi")]
    public string İşlemTipi { get; set; } // "Alım", "Satım"
    
    [BsonElement("urunId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string ÜrünID { get; set; }
    
    [BsonElement("musteriBilgisi")]
    public MusteriBilgi MüşteriBilgisi { get; set; }
    
    [BsonElement("islemTarihi")]
    public DateTime İşlemTarihi { get; set; }
    
    [BsonElement("garantiSuresi")]
    public int? GarantiSüresi { get; set; } // Days, nullable for purchases
    
    [BsonElement("fiyat")]
    public decimal Fiyat { get; set; }
}

public class MusteriBilgi
{
    [BsonElement("adSoyad")]
    public string AdSoyad { get; set; }
    
    [BsonElement("telefon")]
    public string Telefon { get; set; }
    
    [BsonElement("email")]
    public string Email { get; set; }
    
    [BsonElement("kimlikNo")]
    public string KimlikNo { get; set; }
}
```

#### 5. ServisKayıtları Collection
```csharp
public class ServisKaydi : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; }
    
    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; }
    
    [BsonElement("musteriBilgisi")]
    public MusteriBilgi MüşteriBilgisi { get; set; }
    
    [BsonElement("cihazImei")]
    public string CihazIMEI { get; set; }
    
    [BsonElement("arizaAciklamasi")]
    public string ArızaAçıklaması { get; set; }
    
    [BsonElement("kayitTarihi")]
    public DateTime KayıtTarihi { get; set; }
    
    [BsonElement("durum")]
    public string Durum { get; set; } // "Giriş", "Tespit", "Onay", "Tamam", "İade"
    
    [BsonElement("islemPersoneli")]
    public string İşlemPersoneli { get; set; }
    
    [BsonElement("ucretTeklifi")]
    public decimal? ÜcretTeklifi { get; set; }
    
    [BsonElement("onaylandiMi")]
    public bool OnaylandıMı { get; set; }
    
    [BsonElement("tamamlanmaTarihi")]
    public DateTime? TamamlanmaTarihi { get; set; }
}
```

#### 6. Servisİşlemleri Collection
```csharp
public class ServisIslem : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; }
    
    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; }
    
    [BsonElement("servisKayitId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string ServisKayıtID { get; set; }
    
    [BsonElement("islemTarihi")]
    public DateTime İşlemTarihi { get; set; }
    
    [BsonElement("aciklama")]
    public string Açıklama { get; set; }
    
    [BsonElement("kullanilanYedekParca")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string KullanılanYedekParça { get; set; }
    
    [BsonElement("islemTipi")]
    public string İşlemTipi { get; set; } // "Parça Değişimi", "Yazılım", "Test"
    
    [BsonElement("maliyet")]
    public decimal Maliyet { get; set; }
}
```

### MongoDB Indexes

```javascript
// Tenants
db.tenants.createIndex({ "firmaAdi": 1 })

// Kullanıcılar
db.kullanicilar.createIndex({ "tenantId": 1, "email": 1 }, { unique: true })
db.kullanicilar.createIndex({ "email": 1 })

// Envanter
db.envanter.createIndex({ "tenantId": 1, "imei": 1 }, { unique: true })
db.envanter.createIndex({ "tenantId": 1, "durum": 1 })
db.envanter.createIndex({ "tenantId": 1, "kategori": 1 })

// İkinciElİşlemler
db.ikinciElIslemler.createIndex({ "tenantId": 1, "islemTarihi": -1 })
db.ikinciElIslemler.createIndex({ "tenantId": 1, "urunId": 1 })

// ServisKayıtları
db.servisKayitlari.createIndex({ "tenantId": 1, "durum": 1 })
db.servisKayitlari.createIndex({ "tenantId": 1, "cihazImei": 1 })
db.servisKayitlari.createIndex({ "tenantId": 1, "kayitTarihi": -1 })

// Servisİşlemleri
db.servisIslemleri.createIndex({ "tenantId": 1, "servisKayitId": 1 })
```

## Error Handling

### Error Response Structure
```csharp
public class ApiError
{
    public int StatusCode { get; set; }
    public string Message { get; set; }
    public string Details { get; set; }
    public DateTime Timestamp { get; set; }
    public string Path { get; set; }
}
```

### Global Exception Handler
```csharp
public class GlobalExceptionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (TenantNotFoundException ex)
        {
            await HandleExceptionAsync(context, ex, 403);
        }
        catch (UnauthorizedException ex)
        {
            await HandleExceptionAsync(context, ex, 401);
        }
        catch (ValidationException ex)
        {
            await HandleExceptionAsync(context, ex, 400);
        }
        catch (NotFoundException ex)
        {
            await HandleExceptionAsync(context, ex, 404);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex, 500);
        }
    }
}
```

### Custom Exceptions
- `TenantNotFoundException`: Tenant not found or inactive
- `UnauthorizedException`: Invalid credentials or token
- `ValidationException`: Input validation failed
- `NotFoundException`: Resource not found
- `DuplicateResourceException`: Unique constraint violation (e.g., IMEI)

## Testing Strategy

### Unit Testing
- **Service Layer Tests**: Mock repositories, test business logic
- **Repository Tests**: Use in-memory MongoDB or test containers
- **Middleware Tests**: Mock HttpContext, verify tenant extraction
- **Validation Tests**: Test DTO validators

### Integration Testing
- **API Endpoint Tests**: Test full request/response cycle
- **Database Integration**: Test with real MongoDB test instance
- **Authentication Flow**: Test JWT generation and validation
- **Multi-Tenant Isolation**: Verify data isolation between tenants

### Test Data Strategy
- Create test tenants with known IDs
- Seed test data for each tenant
- Verify queries only return tenant-specific data
- Test cross-tenant access prevention

### Testing Tools
- xUnit: Test framework
- Moq: Mocking framework
- FluentAssertions: Assertion library
- Testcontainers: MongoDB test containers
- WebApplicationFactory: Integration testing

## Frontend Architecture

### Component Structure
```
src/
├── components/
│   ├── common/
│   │   ├── Layout.jsx
│   │   ├── Navbar.jsx
│   │   └── Sidebar.jsx
│   ├── envanter/
│   │   ├── EnvanterList.jsx
│   │   ├── EnvanterForm.jsx
│   │   └── EnvanterFilter.jsx
│   ├── ikinciel/
│   │   ├── IkinciElList.jsx
│   │   ├── AlimForm.jsx
│   │   └── SatisForm.jsx
│   ├── servis/
│   │   ├── ServisTabs.jsx
│   │   ├── ServisCard.jsx
│   │   ├── ServisDetail.jsx
│   │   └── IslemForm.jsx
│   └── reports/
│       ├── RevenueChart.jsx
│       └── InventoryValue.jsx
├── services/
│   ├── api.js
│   ├── authService.js
│   ├── envanterService.js
│   ├── ikinciElService.js
│   └── servisService.js
├── store/
│   ├── authSlice.js
│   ├── envanterSlice.js
│   └── servisSlice.js
└── utils/
    ├── axiosConfig.js
    └── constants.js
```

### State Management
- **Auth State**: User, tenant, token
- **Envanter State**: Inventory list, filters, selected item
- **Servis State**: Service records by status, selected service
- **UI State**: Loading states, modals, notifications

### API Integration
```javascript
// Axios interceptor for JWT token
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Axios interceptor for error handling
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Redirect to login
    }
    return Promise.reject(error);
  }
);
```

## Security Considerations

### Authentication Security
- Passwords hashed with BCrypt (cost factor 12)
- JWT tokens with 24-hour expiration
- Refresh token mechanism for extended sessions
- HTTPS only in production

### Authorization
- Role-based access control (Admin/Personel)
- Admin-only endpoints for tenant management
- Service layer validates user permissions

### Data Security
- All queries filtered by TenantId
- No direct tenant switching allowed
- Input validation on all endpoints
- SQL injection prevention (MongoDB parameterized queries)

### API Security
- CORS configuration for allowed origins
- Rate limiting per tenant
- Request size limits
- API versioning for backward compatibility

## Deployment Considerations

### Environment Configuration
```json
{
  "ConnectionStrings": {
    "MongoDB": "mongodb://localhost:27017/mtys"
  },
  "JwtSettings": {
    "Secret": "your-secret-key",
    "Issuer": "MTYS",
    "Audience": "MTYS-Client",
    "ExpirationHours": 24
  },
  "NotificationSettings": {
    "SmsProvider": "Mock",
    "EmailProvider": "Mock"
  }
}
```

### Scalability
- Stateless API design for horizontal scaling
- MongoDB replica set for high availability
- Redis cache for frequently accessed data (future)
- CDN for frontend assets

### Monitoring
- Application logging with Serilog
- MongoDB query performance monitoring
- API response time tracking
- Error rate monitoring per tenant
