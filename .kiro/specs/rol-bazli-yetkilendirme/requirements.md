# Requirements Document

## Introduction

Bu doküman, MTYS (Mobil Ticaret Yönetim Sistemi) için rol bazlı erişim kontrolü (RBAC - Role-Based Access Control) özelliğinin gereksinimlerini tanımlar. Sistem, kullanıcıların rollerine göre farklı modüllere erişim sağlayacak ve login ekranında rol seçimi yapılabilecektir.

## Glossary

- **System**: MTYS (Mobil Ticaret Yönetim Sistemi)
- **User**: Sisteme giriş yapan kullanıcı
- **Role**: Kullanıcının sistem içindeki yetki seviyesi (Admin, Personel, Teknisyen)
- **Module**: Sistemdeki ana işlevsel bölümler (Dashboard, Envanter, Servis, vb.)
- **Login Screen**: Kullanıcı giriş ekranı
- **Navigation Menu**: Sol taraftaki ana menü
- **Permission**: Bir role tanımlı erişim yetkisi

## Requirements

### Requirement 1: Rol Seçimi ile Giriş

**User Story:** Kullanıcı olarak, giriş yaparken rolümü seçebilmek istiyorum, böylece doğru yetkilere sahip olarak sisteme girebilirim.

#### Acceptance Criteria

1. WHEN User login ekranını açtığında, THE System SHALL e-posta ve şifre alanlarının yanında bir rol seçim dropdown'u gösterecek
2. THE System SHALL dropdown'da Admin, Personel ve Teknisyen rollerini listeleyecek
3. WHEN User e-posta, şifre ve rol bilgilerini girip giriş butonuna tıkladığında, THE System SHALL bu üç bilgiyi doğrulayacak
4. IF User yanlış rol seçerse, THEN THE System SHALL "Bu kullanıcı için seçilen rol geçerli değil" hata mesajı gösterecek
5. WHEN User başarılı giriş yaptığında, THE System SHALL seçilen rolü JWT token'a ekleyecek

### Requirement 2: Admin Rolü Yetkileri

**User Story:** Admin kullanıcı olarak, tüm modüllere erişebilmek istiyorum, böylece işletmeyi tam olarak yönetebilirim.

#### Acceptance Criteria

1. WHEN Admin rolündeki User sisteme giriş yaptığında, THE System SHALL tüm modülleri navigation menüsünde gösterecek
2. THE System SHALL Admin kullanıcısına Dashboard, Envanter, İkinci El, Servis Takip, Sıfır İşlemler, Kasa ve Ayarlar modüllerine erişim izni verecek
3. THE System SHALL Admin kullanıcısına Ayarlar modülünde Şirket Bilgileri, Kullanıcı Yönetimi ve Personel Yönetimi sekmelerine erişim izni verecek
4. THE System SHALL Admin kullanıcısına tüm CRUD (Create, Read, Update, Delete) işlemlerini yapma yetkisi verecek
5. WHEN Admin kullanıcı herhangi bir modüle erişmeye çalıştığında, THE System SHALL erişimi engellemeyecek

### Requirement 3: Personel Rolü Yetkileri

**User Story:** Personel kullanıcı olarak, sadece satış ve envanter işlemlerini görebilmek istiyorum, böylece günlük işlerimi yapabilirim.

#### Acceptance Criteria

1. WHEN Personel rolündeki User sisteme giriş yaptığında, THE System SHALL sadece Dashboard, Envanter, İkinci El ve Sıfır İşlemler modüllerini navigation menüsünde gösterecek
2. THE System SHALL Personel kullanıcısına Servis Takip, Kasa ve Ayarlar modüllerini göstermeyecek
3. THE System SHALL Personel kullanıcısına envanter ekleme, düzenleme ve görüntüleme yetkisi verecek
4. THE System SHALL Personel kullanıcısına ikinci el alım-satım işlemleri yapma yetkisi verecek
5. THE System SHALL Personel kullanıcısına sıfır ürün alımı yapma yetkisi verecek
6. IF Personel kullanıcı URL üzerinden yetkisiz bir modüle erişmeye çalışırsa, THEN THE System SHALL "Bu sayfaya erişim yetkiniz yok" mesajı gösterecek

### Requirement 4: Teknisyen Rolü Yetkileri

**User Story:** Teknisyen kullanıcı olarak, sadece servis işlemlerini görebilmek istiyorum, böylece tamir işlerine odaklanabilirim.

#### Acceptance Criteria

1. WHEN Teknisyen rolündeki User sisteme giriş yaptığında, THE System SHALL sadece Dashboard ve Servis Takip modüllerini navigation menüsünde gösterecek
2. THE System SHALL Teknisyen kullanıcısına Envanter, İkinci El, Sıfır İşlemler, Kasa ve Ayarlar modüllerini göstermeyecek
3. THE System SHALL Teknisyen kullanıcısına servis kayıtlarını görüntüleme yetkisi verecek
4. THE System SHALL Teknisyen kullanıcısına servis durumu güncelleme yetkisi verecek
5. THE System SHALL Teknisyen kullanıcısına servis işlemleri ekleme yetkisi verecek
6. THE System SHALL Teknisyen kullanıcısına yeni servis kaydı oluşturma yetkisini vermeyecek
7. IF Teknisyen kullanıcı URL üzerinden yetkisiz bir modüle erişmeye çalışırsa, THEN THE System SHALL "Bu sayfaya erişim yetkiniz yok" mesajı gösterecek

### Requirement 5: Backend Yetkilendirme

**User Story:** Sistem yöneticisi olarak, backend API'lerin rol bazlı korunmasını istiyorum, böylece güvenlik sağlanır.

#### Acceptance Criteria

1. THE System SHALL her API endpoint'inde kullanıcının rolünü JWT token'dan kontrol edecek
2. WHEN User yetkisiz bir API endpoint'e istek gönderdiğinde, THE System SHALL 403 Forbidden hatası dönecek
3. THE System SHALL Admin rolüne tüm API endpoint'lerine erişim izni verecek
4. THE System SHALL Personel rolüne sadece envanter, ikinci el ve sıfır işlemler API'lerine erişim izni verecek
5. THE System SHALL Teknisyen rolüne sadece servis API'lerine erişim izni verecek
6. THE System SHALL her API isteğinde rol kontrolünü loglayacak

### Requirement 6: Dashboard Rol Bazlı İçerik

**User Story:** Kullanıcı olarak, dashboard'da sadece rolüme uygun istatistikleri görmek istiyorum, böylece ilgili bilgilere hızlıca erişebilirim.

#### Acceptance Criteria

1. WHEN Admin kullanıcı dashboard'a girdiğinde, THE System SHALL tüm istatistikleri (envanter, satış, servis, kasa) gösterecek
2. WHEN Personel kullanıcı dashboard'a girdiğinde, THE System SHALL sadece envanter ve satış istatistiklerini gösterecek
3. WHEN Teknisyen kullanıcı dashboard'a girdiğinde, THE System SHALL sadece servis istatistiklerini gösterecek
4. THE System SHALL her rol için özelleştirilmiş dashboard kartları render edecek

### Requirement 7: Kullanıcı Profili ve Rol Gösterimi

**User Story:** Kullanıcı olarak, sistemde hangi rolle giriş yaptığımı görmek istiyorum, böylece yetkilerimin farkında olabilirim.

#### Acceptance Criteria

1. THE System SHALL navigation bar'da kullanıcının adı ve rolünü gösterecek
2. WHEN User profil menüsünü açtığında, THE System SHALL mevcut rolü belirgin şekilde gösterecek
3. THE System SHALL rol bilgisini her sayfada erişilebilir tutacak
4. THE System SHALL kullanıcı çıkış yaptığında rol bilgisini temizleyecek
