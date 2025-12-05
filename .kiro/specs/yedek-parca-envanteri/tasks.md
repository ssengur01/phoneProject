# Implementation Plan - Yedek Parça Envanteri

- [x] 1. Backend Model ve Repository Oluşturma





  - YedekParca model class'ı oluştur (Models/YedekParca.cs)
  - YedekParcaCreateDto oluştur (Models/DTOs/YedekParcaCreateDto.cs)
  - IYedekParcaRepository interface'i oluştur (Repositories/IYedekParcaRepository.cs)
  - YedekParcaRepository implementation'ı oluştur (Repositories/YedekParcaRepository.cs)
  - MongoDB index'lerini DatabaseInitializer'a ekle
  - _Requirements: 1.1, 2.1, 3.1, 4.1_

- [x] 2. Backend Service Katmanı





  - IYedekParcaService interface'i oluştur (Services/IYedekParcaService.cs)
  - YedekParcaService implementation'ı oluştur (Services/ServisService.cs)
  - CRUD metodları: GetAll, GetById, Create, Update, Delete
  - GetStokta metodu (stok > 0 olanlar)
  - UpdateStok metodu (stok azaltma/artırma)
  - Tenant izolasyonu kontrolü
  - _Requirements: 1.2, 2.2, 3.2, 4.2, 5.5_

- [x] 3. Backend Controller





  - YedekParcaController oluştur (Controllers/YedekParcaController.cs)
  - GET /api/yedekparca endpoint'i
  - GET /api/yedekparca/{id} endpoint'i
  - GET /api/yedekparca/stokta endpoint'i
  - POST /api/yedekparca endpoint'i
  - PUT /api/yedekparca/{id} endpoint'i
  - DELETE /api/yedekparca/{id} endpoint'i
  - PUT /api/yedekparca/{id}/stok endpoint'i
  - Authorization: Admin, Personel
  - _Requirements: 1.3, 2.3, 3.3, 4.3_

- [x] 4. Service Registration





  - Program.cs'e repository ve service kayıtlarını ekle
  - Dependency injection yapılandırması
  - _Requirements: 1.1_

- [x] 5. Frontend Service Katmanı





  - yedekParcaService.js oluştur (frontend/src/services/)
  - API metodları: getAll, getById, getStokta, create, update, delete
  - Axios interceptor ile hata yönetimi
  - _Requirements: 1.4, 2.4, 3.4, 4.4_

- [x] 6. Frontend Özet Component





  - YedekParcaOzet.jsx oluştur (frontend/src/components/yedekparca/)
  - Toplam parça sayısı kartı
  - Toplam stok değeri kartı
  - Kritik stok sayısı kartı
  - Düşük stok sayısı kartı
  - _Requirements: 6.3, 6.4_

- [x] 7. Frontend Form Component





  - YedekParcaForm.jsx oluştur (frontend/src/components/yedekparca/)
  - Form alanları: parcaAdi, kategori, uyumluMarka, uyumluModel, stokAdedi, birimFiyat, aciklama
  - Kategori dropdown (Ekran, Batarya, Kamera, vb.)
  - Form validasyonları
  - Create/Update modu
  - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.2_

- [x] 8. Frontend List Component





  - YedekParcaList.jsx oluştur (frontend/src/components/yedekparca/)
  - Tablo: Parça adı, kategori, uyumlu marka/model, stok, fiyat, işlemler
  - Filtreleme: Kategori, Marka, Arama
  - Stok durumu renklendirmesi (kırmızı/sarı/yeşil)
  - Düzenle ve Sil butonları
  - Pagination
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 6.1, 6.2_

- [x] 9. Frontend Ana Sayfa





  - YedekParcaEnvanteri.jsx oluştur (frontend/src/pages/)
  - Sayfa başlığı ve yeni parça butonu
  - YedekParcaOzet component'i
  - YedekParcaList component'i
  - YedekParcaForm dialog'u
  - Silme onay dialog'u
  - State yönetimi ve CRUD işlemleri
  - _Requirements: 1.1, 2.1, 3.1, 4.1_

- [x] 10. Menü ve Route Entegrasyonu





  - permissions.js'e YEDEK_PARCA modülü ekle
  - Admin ve Personel rollerine yetki ver
  - Sidebar.jsx'e menü item'ı ekle (🔧 Yedek Parça Envanteri)
  - App.jsx'e route ekle (/yedekparca)
  - ProtectedRoute ile koruma
  - _Requirements: 2.1_

- [x] 11. Servis İşlemi Model Güncelleme





  - ServisIslem model'ine YedekParcaId alanı ekle
  - ServisIslemCreateDto'ya YedekParcaId ekle
  - Database migration (opsiyonel, mevcut kayıtlar için null)
  - _Requirements: 5.1_

- [x] 12. Servis İşlemi Form Güncelleme





  - ServisIslemForm'a yedek parça dropdown ekle
  - Autocomplete component ile parça seçimi
  - Sadece stokta olan parçaları göster
  - Seçilen parçanın bilgilerini otomatik doldur
  - Adet girişi ve toplam maliyet hesaplama
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 13. Stok Güncelleme Entegrasyonu





  - ServisService.AddOperationAsync metodunu güncelle
  - Yedek parça seçilmişse stok azaltma işlemi ekle
  - YedekParcaService.UpdateStok metodunu çağır
  - Transaction güvenliği
  - Stok yetersizse hata fırlat
  - _Requirements: 5.5_

- [x] 14. Frontend Styling





  - YedekParca component'leri için CSS
  - Stok durumu renk kodları
  - Responsive tasarım
  - _Requirements: 6.1, 6.2_
