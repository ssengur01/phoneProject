# Implementation Plan

- [x] 1. Backend: Login ve Auth Altyapısı




  - [x] 1.1 LoginDto'ya Role alanı ekleme


    - `Models/DTOs/LoginDto.cs` dosyasına `Role` property ekleme
    - Validation attribute'ları ekleme
    - _Requirements: 1.3, 5.1_

  - [x] 1.2 AuthService'e rol doğrulama ekleme


    - `Services/AuthService.cs` içinde `ValidateUserRole` metodu ekleme
    - Login metodunda rol kontrolü yapma
    - Hata mesajları ekleme
    - _Requirements: 1.4, 5.2_

  - [x] 1.3 JWT token'a rol claim'i kontrolü


    - `Services/JwtService.cs` içinde rol claim'inin doğru eklendiğini doğrulama
    - Token parse testleri
    - _Requirements: 5.1_

- [x] 2. Backend: Controller Authorization





  - [x] 2.1 KasaController'a Admin yetkisi ekleme


    - `[Authorize(Roles = "Admin")]` attribute ekleme
    - Tüm endpoint'lere yetki kontrolü
    - _Requirements: 2.2, 5.4_

  - [x] 2.2 TenantController'a Admin yetkisi ekleme


    - Update endpoint'ine Admin yetkisi
    - Hassas bilgilere erişim kontrolü
    - _Requirements: 2.2, 5.4_

  - [x] 2.3 ServisController'a rol bazlı yetki ekleme


    - Create endpoint: Admin ve Personel
    - Update/Delete: Admin ve Teknisyen
    - Read: Tüm roller
    - _Requirements: 4.3, 4.4, 4.5_

  - [x] 2.4 SifirIslemController'a yetki ekleme


    - Admin ve Personel erişimi
    - Teknisyen erişimini engelleme
    - _Requirements: 3.5_

- [x] 3. Frontend: Permission Configuration





  - [x] 3.1 Permission config dosyası oluşturma


    - `frontend/src/config/permissions.js` oluşturma
    - MODULES ve ROLE_PERMISSIONS tanımlama
    - Export yapılandırması
    - _Requirements: 2.1, 3.1, 4.1_

  - [x] 3.2 Permission helper fonksiyonları


    - `hasPermission(role, module)` fonksiyonu
    - `canAccessRoute(role, path)` fonksiyonu
    - `getAvailableModules(role)` fonksiyonu
    - _Requirements: 2.5, 3.6, 4.7_

- [x] 4. Frontend: Auth Context Enhancement





  - [x] 4.1 AuthContext'e rol yönetimi ekleme


    - `frontend/src/contexts/AuthContext.jsx` güncelleme
    - Rol bilgisini state'e ekleme
    - localStorage'a rol kaydetme
    - _Requirements: 1.5, 7.2_

  - [x] 4.2 Permission kontrol fonksiyonları ekleme


    - `hasPermission` fonksiyonu context'e ekleme
    - `canAccess` fonksiyonu context'e ekleme
    - Hook olarak export etme
    - _Requirements: 2.5, 3.6, 4.7_

- [x] 5. Frontend: Login Screen Enhancement





  - [x] 5.1 Rol seçimi dropdown ekleme


    - `frontend/src/pages/Login.jsx` güncelleme
    - Material-UI Select component ekleme
    - Rol listesi state yönetimi
    - _Requirements: 1.1, 1.2_

  - [x] 5.2 Login request'e rol ekleme


    - authService.login metoduna rol parametresi ekleme
    - API request body'sine rol ekleme
    - _Requirements: 1.3_

  - [x] 5.3 Rol doğrulama hata mesajları


    - Hata mesajı gösterimi
    - Kullanıcı dostu mesajlar
    - _Requirements: 1.4_

- [x] 6. Frontend: Protected Route Component





  - [x] 6.1 ProtectedRoute component oluşturma


    - `frontend/src/components/common/ProtectedRoute.jsx` oluşturma
    - Yetki kontrolü mantığı
    - Redirect işlemi
    - _Requirements: 3.6, 4.7_

  - [x] 6.2 Route'lara ProtectedRoute ekleme


    - `frontend/src/App.jsx` güncelleme
    - Her route için gerekli modül tanımlama
    - Yetkisiz erişim sayfası oluşturma
    - _Requirements: 3.6, 4.7_

- [x] 7. Frontend: Sidebar Navigation Enhancement





  - [x] 7.1 Sidebar'ı rol bazlı filtreleme


    - `frontend/src/components/layout/Sidebar.jsx` güncelleme
    - Menü itemlarını permission'a göre filtreleme
    - Dinamik menü render
    - _Requirements: 2.1, 3.1, 4.1_

  - [x] 7.2 Rol badge'i ekleme


    - Kullanıcı adının yanına rol gösterimi
    - Renk kodlaması (Admin: kırmızı, Personel: mavi, Teknisyen: yeşil)
    - _Requirements: 7.1, 7.2_

- [x] 8. Frontend: Dashboard Rol Bazlı İçerik






  - [x] 8.1 Dashboard kartlarını filtreleme

    - `frontend/src/pages/Dashboard.jsx` güncelleme
    - Rol bazlı kart gösterimi
    - Admin: Tüm kartlar
    - Personel: Envanter ve satış kartları
    - Teknisyen: Sadece servis kartları
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 9. Frontend: Unauthorized Access Page






  - [x] 9.1 Yetkisiz erişim sayfası oluşturma

    - `frontend/src/pages/Unauthorized.jsx` oluşturma
    - Kullanıcı dostu mesaj
    - Ana sayfaya dönüş butonu
    - _Requirements: 3.6, 4.7_

- [x] 10. Testing ve Validation





  - [x] 10.1 Backend API testleri


    - Her rol için endpoint erişim testleri
    - Yetkisiz erişim testleri
    - Rol doğrulama testleri
    - _Requirements: Tüm backend requirements_

  - [x] 10.2 Frontend UI testleri


    - Login ekranı rol seçimi testi
    - Sidebar menü filtreleme testi
    - Protected route testleri
    - Dashboard içerik testleri
    - _Requirements: Tüm frontend requirements_


  - [x] 10.3 Integration testleri

    - End-to-end rol bazlı akış testleri
    - Her rol için tam sistem testi
    - Edge case testleri
    - _Requirements: Tüm requirements_
