# Requirements Document

## Introduction

Mobil Ticaret Yönetim Sistemi (MTYS), küçük ve orta ölçekli cep telefonu alım satım ve teknik servis işletmeleri için tasarlanmış bir SaaS platformudur. Sistem, multi-tenant mimarisi ile her işletmenin verilerini güvenli bir şekilde izole ederek envanter yönetimi, ikinci el alım-satım takibi ve teknik servis süreçlerini yönetir.

## Glossary

- **MTYS (Mobil Ticaret Yönetim Sistemi)**: Cep telefonu alım satım ve teknik servis işletmeleri için geliştirilen SaaS platformu
- **Tenant**: Sistemde kayıtlı bir işletme/kiracı
- **TenantId**: Her kiracıyı benzersiz şekilde tanımlayan kimlik numarası
- **API**: Backend uygulama programlama arayüzü (C# .NET Core)
- **MongoDB**: Belge tabanlı NoSQL veritabanı sistemi
- **JWT**: JSON Web Token - kimlik doğrulama için kullanılan token standardı
- **IMEI**: Cihazları benzersiz şekilde tanımlayan uluslararası kimlik numarası
- **CRUD**: Create, Read, Update, Delete - temel veri işlemleri
- **Middleware**: HTTP isteklerini işleyen ara yazılım katmanı
- **Frontend**: Kullanıcı arayüzü katmanı (Web SPA)
- **Envanter**: Stok yönetim sistemi
- **İkinci El İşlem**: Kullanılmış cihazların alım-satım kayıtları
- **Servis Kaydı**: Teknik servis iş akışı kaydı
- **Yedek Parça**: Servis işlemlerinde kullanılan değiştirilebilir parçalar

## Requirements

### Requirement 1

**User Story:** As a system administrator, I want a multi-tenant architecture, so that each business's data is securely isolated from other tenants

#### Acceptance Criteria

1. THE MTYS SHALL store a unique TenantId field in every MongoDB collection
2. WHEN a user authenticates, THE MTYS SHALL assign the corresponding TenantId to the user session
3. THE MTYS SHALL prevent access to data belonging to different TenantId values than the authenticated user's TenantId
4. THE MTYS SHALL maintain a Tenants collection with fields: ID, FirmaAdı, AbonelikTipi, AktifMi, and BaşlangıçTarihi
5. WHERE a tenant is marked as inactive (AktifMi equals false), THE MTYS SHALL deny authentication requests for users belonging to that TenantId

### Requirement 2

**User Story:** As a business owner, I want secure user authentication and authorization, so that only authorized personnel can access the system

#### Acceptance Criteria

1. THE MTYS SHALL implement JWT-based authentication for all API requests
2. THE MTYS SHALL store user credentials with hashed passwords in the Kullanıcılar collection
3. THE MTYS SHALL maintain user records with fields: ID, TenantId, Ad, Soyad, E-posta, Şifre (Hash), and Rol
4. THE MTYS SHALL support two role types: Admin and Personel
5. WHEN a user attempts to authenticate, THE MTYS SHALL validate the credentials and return a JWT token containing the TenantId and user role

### Requirement 3

**User Story:** As a middleware component, I want to validate TenantId on every request, so that data isolation is enforced at the API level

#### Acceptance Criteria

1. THE MTYS SHALL implement a TenantMiddleware component that processes every HTTP request
2. WHEN an API request is received, THE TenantMiddleware SHALL extract the TenantId from the JWT token
3. THE TenantMiddleware SHALL attach the validated TenantId to the request context
4. IF a request contains an invalid or missing TenantId, THEN THE TenantMiddleware SHALL reject the request with an unauthorized error
5. THE MTYS SHALL ensure all database queries filter results by the TenantId from the request context

### Requirement 4

**User Story:** As a store manager, I want to manage inventory for both new and second-hand devices, so that I can track all products in stock

#### Acceptance Criteria

1. THE MTYS SHALL maintain an Envanter collection with fields: ID, TenantId, Marka, Model, IMEI, Durum, Kategori, AlışFiyatı, SatışFiyatı, and StokAdedi
2. THE MTYS SHALL support two Durum values: Sıfır and 2. El
3. THE MTYS SHALL support two Kategori values: Alım and Satım Stok
4. WHEN a user queries inventory, THE MTYS SHALL return only records matching the user's TenantId
5. THE MTYS SHALL provide CRUD API endpoints at /api/envanter for inventory management

### Requirement 5

**User Story:** As a store employee, I want to record second-hand device transactions, so that I can track purchase and sale history with warranty information

#### Acceptance Criteria

1. THE MTYS SHALL maintain an İkinciElİşlemler collection with fields: ID, TenantId, İşlemTipi, ÜrünID, MüşteriBilgisi, İşlemTarihi, GarantiSüresi, and Fiyat
2. THE MTYS SHALL support two İşlemTipi values: Alım and Satım
3. THE MTYS SHALL link each transaction to an Envanter record via ÜrünID
4. WHEN recording a second-hand purchase (Alım), THE MTYS SHALL store customer identification information in MüşteriBilgisi
5. WHEN recording a second-hand sale (Satım), THE MTYS SHALL store the warranty period in GarantiSüresi
6. THE MTYS SHALL provide CRUD API endpoints at /api/ikinciel for second-hand transaction management

### Requirement 6

**User Story:** As a service technician, I want to track repair requests through their lifecycle, so that I can manage service workflow from intake to completion

#### Acceptance Criteria

1. THE MTYS SHALL maintain a ServisKayıtları collection with fields: ID, TenantId, MüşteriBilgisi, CihazIMEI, ArızaAçıklaması, KayıtTarihi, Durum, İşlemPersoneli, ÜcretTeklifi, and OnaylandıMı
2. THE MTYS SHALL support five Durum values: Giriş, Tespit, Onay, Tamam, and İade
3. WHEN a service record is created, THE MTYS SHALL set the initial Durum to Giriş
4. THE MTYS SHALL allow updating the Durum field to track service progress
5. THE MTYS SHALL provide CRUD API endpoints at /api/servis for service record management

### Requirement 7

**User Story:** As a service technician, I want to log detailed service operations and parts used, so that I can maintain a complete repair history

#### Acceptance Criteria

1. THE MTYS SHALL maintain a Servisİşlemleri collection with fields: ID, ServisKayıtID, İşlemTarihi, Açıklama, KullanılanYedekParça, and İşlemTipi
2. THE MTYS SHALL link each service operation to a ServisKayıtları record via ServisKayıtID
3. THE MTYS SHALL support three İşlemTipi values: Parça Değişimi, Yazılım, and Test
4. WHEN a service operation uses spare parts, THE MTYS SHALL record the part ID in KullanılanYedekParça
5. THE MTYS SHALL provide API endpoints for creating and retrieving service operations

### Requirement 8

**User Story:** As a business owner, I want a web interface to manage inventory, so that I can easily add, view, and filter products

#### Acceptance Criteria

1. THE Frontend SHALL display inventory items in a filterable list view
2. THE Frontend SHALL provide separate filtering options for Durum (Sıfır/2. El)
3. THE Frontend SHALL display IMEI, Marka, Model, and pricing information for each inventory item
4. THE Frontend SHALL provide a quick stock entry form for adding new devices
5. WHEN a user submits the stock entry form, THE Frontend SHALL send a POST request to /api/envanter

### Requirement 9

**User Story:** As a business owner, I want to track second-hand transactions with customer information, so that I can maintain purchase and warranty records

#### Acceptance Criteria

1. THE Frontend SHALL provide a form for recording second-hand purchases with fields for customer information and purchase price
2. THE Frontend SHALL provide a form for recording second-hand sales with warranty period selection
3. THE Frontend SHALL display a list of all second-hand transactions filtered by İşlemTipi
4. THE Frontend SHALL link each transaction to the corresponding inventory item
5. WHEN displaying a sale transaction, THE Frontend SHALL show the remaining warranty period

### Requirement 10

**User Story:** As a service manager, I want a service tracking panel with status-based tabs, so that I can monitor all repairs at different stages

#### Acceptance Criteria

1. THE Frontend SHALL display service records in a tabbed interface organized by Durum
2. THE Frontend SHALL provide tabs for: Giriş, Tespit, Onay Bekliyor, Tamamlandı, and İade
3. WHEN a user selects a tab, THE Frontend SHALL display only service records with the corresponding Durum value
4. THE Frontend SHALL display customer information, device IMEI, fault description, and assigned technician for each service record
5. THE Frontend SHALL allow updating the service status by moving records between tabs

### Requirement 11

**User Story:** As a service technician, I want to record service operations and parts used, so that I can document the repair process

#### Acceptance Criteria

1. THE Frontend SHALL provide a service detail view showing all operations for a specific service record
2. THE Frontend SHALL provide a form for adding new service operations with fields: İşlemTarihi, Açıklama, İşlemTipi, and KullanılanYedekParça
3. WHEN a user selects İşlemTipi as Parça Değişimi, THE Frontend SHALL display a spare parts selection field
4. THE Frontend SHALL display the total cost including parts and labor for each service record
5. THE Frontend SHALL allow marking a service as approved (OnaylandıMı) before completion

### Requirement 12

**User Story:** As a business owner, I want to view reports on sales and service metrics, so that I can analyze business performance

#### Acceptance Criteria

1. THE Frontend SHALL display monthly and yearly revenue reports for purchases and sales
2. THE Frontend SHALL display a report showing the most frequently repaired device models
3. THE Frontend SHALL calculate and display total inventory value based on AlışFiyatı
4. THE Frontend SHALL provide date range filters for all reports
5. THE Frontend SHALL retrieve report data from dedicated API endpoints

### Requirement 13

**User Story:** As a business owner, I want to manage tenant settings and subscription information, so that I can maintain business profile and billing details

#### Acceptance Criteria

1. THE Frontend SHALL display tenant information including FirmaAdı, AbonelikTipi, and BaşlangıçTarihi
2. THE Frontend SHALL allow Admin users to update business name and billing information
3. THE Frontend SHALL display the current subscription status (AktifMi)
4. WHERE the user role is Personel, THE Frontend SHALL display tenant information in read-only mode
5. THE Frontend SHALL retrieve tenant data from /api/tenants endpoint

### Requirement 14

**User Story:** As a customer, I want to receive status updates for my device repair, so that I am informed about the service progress

#### Acceptance Criteria

1. WHEN a service status changes, THE MTYS SHALL trigger a notification event
2. THE MTYS SHALL support SMS and email notification channels (mockup integration)
3. THE MTYS SHALL send notifications to the customer contact information stored in MüşteriBilgisi
4. THE MTYS SHALL include service record ID, current status, and estimated completion time in notifications
5. THE Frontend SHALL provide a toggle to enable or disable automatic notifications for each service record
