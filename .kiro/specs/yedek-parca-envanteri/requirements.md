# Requirements Document

## Introduction

Yedek Parça Envanteri modülü, servis işlemlerinde kullanılan yedek parçaların sistematik olarak yönetilmesini sağlayan bir modüldür. Bu modül sayesinde yedek parçalar kayıt edilir, stok takibi yapılır ve servis işlemlerinde manuel yazım yerine listeden seçim yapılır.

## Glossary

- **Yedek Parça Envanteri**: Servis işlemlerinde kullanılan yedek parçaların kayıt ve stok yönetim sistemi
- **Parça**: Cihaz tamirinde kullanılan fiziksel bileşen (ekran, batarya, kamera vb.)
- **Stok Adedi**: Depoda mevcut olan parça sayısı
- **Uyumlu Model**: Parçanın hangi cihaz modelleriyle uyumlu olduğu bilgisi
- **Servis İşlemi**: Cihaz tamiri sırasında yapılan işlem kaydı

## Requirements

### Requirement 1

**User Story:** Admin veya Personel olarak, yedek parça envanterine yeni parça ekleyebilmek istiyorum, böylece stok takibi yapabilirim.

#### Acceptance Criteria

1. WHEN Admin veya Personel yeni parça ekleme formunu açtığında, THE Sistem SHALL parça adı, kategori, uyumlu marka, uyumlu model, stok adedi, birim fiyat ve açıklama alanlarını gösterir
2. WHEN kullanıcı tüm zorunlu alanları doldurduğunda, THE Sistem SHALL parçayı tenant ID ile birlikte veritabanına kaydeder
3. WHEN parça başarıyla kaydedildiğinde, THE Sistem SHALL kullanıcıya başarı mesajı gösterir ve listeyi günceller
4. IF stok adedi negatif girilirse, THEN THE Sistem SHALL hata mesajı gösterir

### Requirement 2

**User Story:** Admin veya Personel olarak, mevcut yedek parçaları listeleyebilmek ve filtreleyebilmek istiyorum, böylece stok durumunu takip edebilirim.

#### Acceptance Criteria

1. WHEN kullanıcı Yedek Parça Envanteri sayfasını açtığında, THE Sistem SHALL tenant'a ait tüm parçaları listeler
2. WHEN kullanıcı kategori filtresini kullandığında, THE Sistem SHALL sadece seçilen kategorideki parçaları gösterir
3. WHEN kullanıcı marka filtresini kullandığında, THE Sistem SHALL sadece seçilen markaya uyumlu parçaları gösterir
4. WHEN kullanıcı arama kutusuna metin girdiğinde, THE Sistem SHALL parça adı veya modele göre filtreleme yapar
5. THE Sistem SHALL her parça için stok adedi, birim fiyat ve uyumluluk bilgilerini gösterir

### Requirement 3

**User Story:** Admin veya Personel olarak, yedek parça bilgilerini güncelleyebilmek istiyorum, böylece stok ve fiyat değişikliklerini yansıtabilirim.

#### Acceptance Criteria

1. WHEN kullanıcı düzenle butonuna tıkladığında, THE Sistem SHALL mevcut parça bilgilerini formda gösterir
2. WHEN kullanıcı bilgileri güncellediğinde, THE Sistem SHALL değişiklikleri veritabanına kaydeder
3. WHEN stok adedi güncellendiğinde, THE Sistem SHALL yeni stok miktarını anında yansıtır
4. THE Sistem SHALL güncelleme tarihini otomatik olarak kaydeder

### Requirement 4

**User Story:** Admin olarak, kullanılmayan yedek parçaları silebilmek istiyorum, böylece envanter temiz kalır.

#### Acceptance Criteria

1. WHEN Admin silme butonuna tıkladığında, THE Sistem SHALL onay dialog'u gösterir
2. WHEN kullanıcı silme işlemini onayladığında, THE Sistem SHALL parçayı veritabanından siler
3. THE Sistem SHALL silme işleminden sonra listeyi günceller
4. IF parça servis işlemlerinde kullanılmışsa, THEN THE Sistem SHALL uyarı mesajı gösterir

### Requirement 5

**User Story:** Teknisyen veya Admin olarak, servis işlemi eklerken yedek parçaları listeden seçebilmek istiyorum, böylece manuel yazım hatası olmaz.

#### Acceptance Criteria

1. WHEN kullanıcı servis işlemi formunda yedek parça alanına tıkladığında, THE Sistem SHALL envanterdeki parçaları dropdown listede gösterir
2. WHEN kullanıcı bir parça seçtiğinde, THE Sistem SHALL parça adı, model ve birim fiyatı otomatik olarak doldurur
3. WHEN kullanıcı adet girdiğinde, THE Sistem SHALL toplam maliyeti otomatik hesaplar
4. THE Sistem SHALL sadece stokta olan (stok adedi > 0) parçaları seçilebilir gösterir
5. WHEN servis işlemi kaydedildiğinde, THE Sistem SHALL seçilen parçanın stok adetini azaltır

### Requirement 6

**User Story:** Admin veya Personel olarak, stok durumunu görebilmek istiyorum, böylece kritik stok seviyelerini takip edebilirim.

#### Acceptance Criteria

1. WHEN stok adedi 5 veya daha az olduğunda, THE Sistem SHALL parçayı kırmızı renkte vurgular
2. WHEN stok adedi 10 veya daha az olduğunda, THE Sistem SHALL parçayı sarı renkte vurgular
3. THE Sistem SHALL stok durumu istatistiklerini özet panelde gösterir
4. THE Sistem SHALL toplam parça sayısı, toplam stok değeri ve kritik stok sayısını gösterir
