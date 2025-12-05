# Design Document - Yedek Parça Envanteri

## Overview

Yedek Parça Envanteri modülü, mevcut MTYS sistemine entegre edilecek yeni bir modüldür. Backend'de MongoDB koleksiyonu, servis katmanı ve controller; frontend'de ise sayfa, component'ler ve servis katmanı oluşturulacaktır.

## Architecture

### Backend Architecture
```
Controllers/YedekParcaController.cs
    ↓
Services/IYedekParcaService.cs
Services/YedekParcaService.cs
    ↓
Repositories/IYedekParcaRepository.cs
Repositories/YedekParcaRepository.cs
    ↓
MongoDB: yedekparcalar collection
```

### Frontend Architecture
```
pages/YedekParcaEnvanteri.jsx
    ↓
components/yedekparca/
    - YedekParcaList.jsx
    - YedekParcaForm.jsx
    - YedekParcaOzet.jsx
    ↓
services/yedekParcaService.js
    ↓
API: /api/yedekparca
```

## Components and Interfaces

### Backend Models

#### YedekParca Model
```csharp
public class YedekParca : IEntity
{
    public string? Id { get; set; }
    public string TenantId { get; set; }
    public string ParcaAdi { get; set; }
    public string Kategori { get; set; } // Ekran, Batarya, Kamera, vb.
    public string UyumluMarka { get; set; }
    public string UyumluModel { get; set; }
    public int StokAdedi { get; set; }
    public decimal BirimFiyat { get; set; }
    public string? Aciklama { get; set; }
    public DateTime OlusturmaTarihi { get; set; }
    public DateTime? GuncellemeTarihi { get; set; }
}
```

#### YedekParcaCreateDto
```csharp
public class YedekParcaCreateDto
{
    public string ParcaAdi { get; set; }
    public string Kategori { get; set; }
    public string UyumluMarka { get; set; }
    public string UyumluModel { get; set; }
    public int StokAdedi { get; set; }
    public decimal BirimFiyat { get; set; }
    public string? Aciklama { get; set; }
}
```

### Backend Endpoints

```
GET    /api/yedekparca              - Tüm parçaları listele
GET    /api/yedekparca/{id}         - Tek parça detayı
GET    /api/yedekparca/stokta       - Stokta olan parçalar (stok > 0)
POST   /api/yedekparca              - Yeni parça ekle
PUT    /api/yedekparca/{id}         - Parça güncelle
DELETE /api/yedekparca/{id}         - Parça sil
PUT    /api/yedekparca/{id}/stok    - Stok güncelle (azalt/artır)
```

### Frontend Components

#### YedekParcaEnvanteri.jsx (Main Page)
- Sayfa başlığı ve yeni parça ekleme butonu
- YedekParcaOzet component'i (istatistikler)
- YedekParcaList component'i (tablo)
- YedekParcaForm dialog'u
- Silme onay dialog'u

#### YedekParcaList.jsx
- Filtreleme: Kategori, Marka, Arama
- Tablo: Parça adı, kategori, uyumlu model, stok, fiyat
- Stok durumu renklendirmesi
- Düzenle ve Sil butonları
- Pagination

#### YedekParcaForm.jsx
- Form alanları: Parça adı, kategori, marka, model, stok, fiyat, açıklama
- Validasyon
- Create/Update modu

#### YedekParcaOzet.jsx
- Toplam parça sayısı
- Toplam stok değeri
- Kritik stok sayısı (≤5)
- Düşük stok sayısı (≤10)

### Servis İşlemi Entegrasyonu

#### ServisIslemForm Güncellemesi
- Yedek parça alanı: Manuel text input → Dropdown select
- Parça seçimi: Autocomplete component
- Otomatik fiyat doldurma
- Adet girişi ve toplam hesaplama
- Stok kontrolü

#### Stok Güncelleme
- Servis işlemi kaydedildiğinde
- Seçilen parçanın stok adedi azaltılır
- Transaction güvenliği

## Data Models

### MongoDB Collection: yedekparcalar

```json
{
  "_id": "ObjectId",
  "tenantId": "string",
  "parcaAdi": "iPhone 12 Pro Ekran",
  "kategori": "Ekran",
  "uyumluMarka": "Apple",
  "uyumluModel": "iPhone 12 Pro",
  "stokAdedi": 15,
  "birimFiyat": 2500.00,
  "aciklama": "Orijinal OLED ekran",
  "olusturmaTarihi": "ISODate",
  "guncellemeTarihi": "ISODate"
}
```

### Indexes
```javascript
db.yedekparcalar.createIndex({ "tenantId": 1 })
db.yedekparcalar.createIndex({ "tenantId": 1, "kategori": 1 })
db.yedekparcalar.createIndex({ "tenantId": 1, "uyumluMarka": 1 })
db.yedekparcalar.createIndex({ "tenantId": 1, "stokAdedi": 1 })
```

## Error Handling

### Backend Errors
- 400: Validation hatası (negatif stok, boş alan)
- 404: Parça bulunamadı
- 409: Stok yetersiz (servis işlemi için)
- 500: Sunucu hatası

### Frontend Error Messages
- "Parça adı gereklidir"
- "Stok adedi 0 veya daha büyük olmalıdır"
- "Birim fiyat geçerli bir sayı olmalıdır"
- "Stok yetersiz, mevcut: X adet"

## Testing Strategy

### Backend Tests
- Repository CRUD testleri
- Service business logic testleri
- Controller endpoint testleri
- Tenant izolasyon testleri
- Stok güncelleme testleri

### Frontend Tests
- Component render testleri
- Form validasyon testleri
- Filtreleme testleri
- Servis entegrasyon testleri

## UI/UX Design

### Renk Kodları (Stok Durumu)
- Kritik (≤5): Kırmızı (#f44336)
- Düşük (≤10): Sarı/Turuncu (#ff9800)
- Normal (>10): Yeşil (#4caf50)

### Kategori Listesi
- Ekran
- Batarya
- Kamera
- Şarj Soketi
- Hoparlör
- Mikrofon
- Tuş Takımı
- Kasa
- Diğer

### Form Validasyonları
- Parça Adı: Zorunlu, min 3 karakter
- Kategori: Zorunlu, dropdown
- Uyumlu Marka: Zorunlu
- Uyumlu Model: Zorunlu
- Stok Adedi: Zorunlu, ≥0, integer
- Birim Fiyat: Zorunlu, >0, decimal

## Integration Points

### Menü Entegrasyonu
- Sidebar'a "Yedek Parça Envanteri" menü item'ı eklenecek
- İkon: 🔧 veya parça ikonu
- Yetki: Admin, Personel
- Route: /yedekparca

### Permissions
```javascript
MODULES.YEDEK_PARCA = 'yedekparca'

ROLE_PERMISSIONS = {
  Admin: [..., MODULES.YEDEK_PARCA],
  Personel: [..., MODULES.YEDEK_PARCA],
  Teknisyen: [...] // Yok
}
```

### Servis İşlemi Entegrasyonu
- ServisIslemCreateDto'ya yedekParcaId alanı eklenecek
- ServisIslem model'ine yedekParcaId referansı eklenecek
- Servis işlemi kaydedildiğinde stok otomatik azalacak
- İşlem silindiğinde stok geri artırılacak (opsiyonel)

## Performance Considerations

- Parça listesi pagination ile yüklenecek (10-25-50 kayıt)
- Dropdown için sadece stokta olan parçalar çekilecek
- Index'ler ile hızlı filtreleme
- Frontend'de debounce ile arama optimizasyonu

## Security

- Tenant izolasyonu her endpoint'te kontrol edilecek
- Sadece Admin ve Personel CRUD yapabilir
- Teknisyen sadece okuma yapabilir (servis işleminde)
- Stok güncelleme işlemleri loglanacak
