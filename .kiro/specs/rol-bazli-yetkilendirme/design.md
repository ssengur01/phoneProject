# Design Document

## Overview

Bu doküman, MTYS için rol bazlı erişim kontrolü (RBAC) sisteminin teknik tasarımını açıklar. Sistem, kullanıcıların rollerine göre modül erişimini kontrol edecek ve hem frontend hem backend seviyesinde güvenlik sağlayacaktır.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Login Screen │  │ Auth Context │  │ Route Guard  │      │
│  │ + Role Select│──│ + Role Info  │──│ + Permission │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
└────────────────────────────┼─────────────────────────────────┘
                             │ JWT Token (with role)
                             │
┌────────────────────────────┼─────────────────────────────────┐
│                        Backend                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth Service │  │ JWT Service  │  │ Authorization│      │
│  │ + Role Check │──│ + Role Claim │──│ Middleware   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
│                     ┌──────┴──────┐                         │
│                     │  Controllers │                         │
│                     │  [Authorize] │                         │
│                     └─────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Frontend Components

#### 1.1 Login Component Enhancement

**Dosya**: `frontend/src/pages/Login.jsx`

**Değişiklikler**:
- Rol seçimi dropdown ekleme
- Seçilen rolü login request'e ekleme
- Rol doğrulama hata mesajları

**Yeni State**:
```javascript
const [selectedRole, setSelectedRole] = useState('');
const roles = ['Admin', 'Personel', 'Teknisyen'];
```

#### 1.2 Auth Context Enhancement

**Dosya**: `frontend/src/contexts/AuthContext.jsx`

**Değişiklikler**:
- Rol bilgisini context'e ekleme
- Rol bazlı yetki kontrolü fonksiyonları
- Rol bilgisini localStorage'a kaydetme

**Yeni Interface**:
```javascript
{
  user: {
    id: string,
    email: string,
    adSoyad: string,
    rol: string,  // 'Admin' | 'Personel' | 'Teknisyen'
    tenantId: string
  },
  hasPermission: (module: string) => boolean,
  canAccess: (route: string) => boolean
}
```

#### 1.3 Permission Configuration

**Yeni Dosya**: `frontend/src/config/permissions.js`

**İçerik**:
```javascript
export const MODULES = {
  DASHBOARD: 'dashboard',
  ENVANTER: 'envanter',
  IKINCI_EL: 'ikinciel',
  SERVIS: 'servis',
  SIFIR_ISLEM: 'sifirislem',
  KASA: 'kasa',
  AYARLAR: 'ayarlar'
};

export const ROLE_PERMISSIONS = {
  Admin: [
    MODULES.DASHBOARD,
    MODULES.ENVANTER,
    MODULES.IKINCI_EL,
    MODULES.SERVIS,
    MODULES.SIFIR_ISLEM,
    MODULES.KASA,
    MODULES.AYARLAR
  ],
  Personel: [
    MODULES.DASHBOARD,
    MODULES.ENVANTER,
    MODULES.IKINCI_EL,
    MODULES.SIFIR_ISLEM
  ],
  Teknisyen: [
    MODULES.DASHBOARD,
    MODULES.SERVIS
  ]
};
```

#### 1.4 Protected Route Component

**Yeni Dosya**: `frontend/src/components/common/ProtectedRoute.jsx`

**Amaç**: Route seviyesinde yetki kontrolü

**Kullanım**:
```javascript
<Route 
  path="/kasa" 
  element={
    <ProtectedRoute requiredModule="kasa">
      <Kasa />
    </ProtectedRoute>
  } 
/>
```

#### 1.5 Sidebar Navigation Enhancement

**Dosya**: `frontend/src/components/layout/Sidebar.jsx`

**Değişiklikler**:
- Menü itemlarını rol bazlı filtreleme
- Yetkisiz modülleri gizleme
- Rol badge'i gösterme

### 2. Backend Components

#### 2.1 Login DTO Enhancement

**Dosya**: `Models/DTOs/LoginDto.cs`

**Değişiklik**:
```csharp
public class LoginDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;  // YENİ
}
```

#### 2.2 Auth Service Enhancement

**Dosya**: `Services/AuthService.cs`

**Değişiklikler**:
- Login metodunda rol doğrulama
- Kullanıcının gerçek rolü ile seçilen rolü karşılaştırma
- Hata mesajları

**Yeni Metod**:
```csharp
private bool ValidateUserRole(Kullanici user, string selectedRole)
{
    return user.Rol == selectedRole;
}
```

#### 2.3 JWT Service Enhancement

**Dosya**: `Services/JwtService.cs`

**Değişiklik**: Token'a rol claim'i zaten ekleniyor, değişiklik gerekmez.

#### 2.4 Authorization Attributes

**Yeni Dosya**: `Attributes/RequireRoleAttribute.cs`

**Amaç**: Controller seviyesinde rol kontrolü

**Kullanım**:
```csharp
[RequireRole("Admin")]
[HttpGet("sensitive-data")]
public async Task<IActionResult> GetSensitiveData()
{
    // Sadece Admin erişebilir
}
```

#### 2.5 Controller Enhancements

**Değişiklikler**:
- Hassas endpoint'lere `[Authorize(Roles = "Admin")]` ekleme
- Kasa controller'a Admin yetkisi
- Ayarlar controller'a Admin yetkisi
- Servis create endpoint'ine Admin/Personel yetkisi

## Data Models

### Frontend

#### User Model Enhancement
```typescript
interface User {
  id: string;
  email: string;
  adSoyad: string;
  rol: 'Admin' | 'Personel' | 'Teknisyen';
  tenantId: string;
  tenantName: string;
}
```

### Backend

Mevcut `Kullanici` modeli yeterli, değişiklik gerekmez.

## Error Handling

### Frontend Error Messages

```javascript
const ERROR_MESSAGES = {
  INVALID_ROLE: 'Bu kullanıcı için seçilen rol geçerli değil',
  UNAUTHORIZED_ACCESS: 'Bu sayfaya erişim yetkiniz yok',
  ROLE_REQUIRED: 'Lütfen bir rol seçin',
  PERMISSION_DENIED: 'Bu işlem için yetkiniz yok'
};
```

### Backend Error Responses

```csharp
// 403 Forbidden
{
  "message": "Bu işlem için yetkiniz yok",
  "requiredRole": "Admin",
  "userRole": "Personel"
}

// 400 Bad Request (Rol doğrulama hatası)
{
  "message": "Seçilen rol kullanıcı rolü ile eşleşmiyor",
  "selectedRole": "Admin",
  "userRole": "Personel"
}
```

## Testing Strategy

### Frontend Tests

1. **Login Component Tests**
   - Rol dropdown render testi
   - Rol seçimi testi
   - Rol doğrulama hata mesajı testi

2. **Auth Context Tests**
   - hasPermission fonksiyon testi
   - canAccess fonksiyon testi
   - Rol bazlı yetki kontrolü testi

3. **Protected Route Tests**
   - Yetkili erişim testi
   - Yetkisiz erişim redirect testi

### Backend Tests

1. **Auth Service Tests**
   - Rol doğrulama testi
   - Yanlış rol seçimi testi
   - Başarılı login testi

2. **Authorization Tests**
   - Admin endpoint erişim testi
   - Personel yetkisiz erişim testi
   - Teknisyen yetkisiz erişim testi

## Security Considerations

### 1. JWT Token Security
- Rol bilgisi JWT claim'inde saklanır
- Token her istekte doğrulanır
- Token expiration süresi korunur

### 2. Frontend Security
- Rol kontrolü sadece UI için
- Gerçek güvenlik backend'de
- URL manipülasyonu koruması

### 3. Backend Security
- Her endpoint rol kontrolü yapar
- Authorization middleware kullanılır
- Hassas işlemler loglanır

### 4. Role Validation
- Login sırasında rol doğrulanır
- Kullanıcı sadece kendi rolü ile giriş yapabilir
- Rol değiştirme için yeniden login gerekir

## Performance Considerations

### Frontend
- Permission kontrolü cache'lenir
- Rol bilgisi localStorage'da saklanır
- Gereksiz re-render önlenir

### Backend
- JWT token parse işlemi optimize edilir
- Rol kontrolü middleware seviyesinde yapılır
- Database sorguları minimize edilir

## Migration Strategy

### Phase 1: Backend Hazırlık
1. Login DTO'ya rol alanı ekleme
2. Auth Service'e rol doğrulama ekleme
3. Controller'lara authorization attribute'ları ekleme

### Phase 2: Frontend Hazırlık
1. Login ekranına rol seçimi ekleme
2. Auth Context'e rol yönetimi ekleme
3. Permission configuration oluşturma

### Phase 3: Route Protection
1. Protected Route component oluşturma
2. Route'lara yetki kontrolü ekleme
3. Sidebar'ı rol bazlı filtreleme

### Phase 4: Testing & Deployment
1. Tüm rolleri test etme
2. Edge case'leri kontrol etme
3. Production'a deploy

## Rollback Plan

Eğer sorun çıkarsa:
1. Login ekranından rol seçimini kaldır
2. Tüm kullanıcıları Admin olarak işle
3. Authorization kontrollerini devre dışı bırak
4. Eski versiyona dön
