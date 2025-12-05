# Implementation Plan

- [x] 1. Set up project structure and MongoDB configuration





  - Create ASP.NET Core Web API project with .NET 8
  - Install required NuGet packages: MongoDB.Driver, BCrypt.Net, Microsoft.AspNetCore.Authentication.JwtBearer
  - Configure MongoDB connection in appsettings.json
  - Create MongoDB context and connection service
  - _Requirements: 1.1, 1.4_

- [x] 2. Implement core domain models and interfaces





  - [x] 2.1 Create base entity interfaces (IEntity, ITenantEntity)


    - Define IEntity interface with Id property
    - Define ITenantEntity interface extending IEntity with TenantId property
    - _Requirements: 1.1_

  - [x] 2.2 Create MongoDB collection models


    - Implement Tenant model with BsonElement attributes
    - Implement Kullanici model with TenantId and role fields
    - Implement Envanter model with all inventory fields
    - Implement IkinciElIslem model with MusteriBilgi nested class
    - Implement ServisKaydi model with status workflow fields
    - Implement ServisIslem model with operation details
    - _Requirements: 1.4, 2.3, 4.1, 5.1, 6.1, 7.1_

  - [x] 2.3 Create DTO models for API requests and responses


    - Create LoginRequest, RegisterRequest, AuthResponse DTOs
    - Create EnvanterCreateDto, EnvanterUpdateDto DTOs
    - Create IkinciElAlimDto, IkinciElSatisDto DTOs
    - Create ServisKaydiCreateDto, ServisIslemCreateDto DTOs
    - _Requirements: 2.5, 4.5, 5.6, 6.5_

- [x] 3. Implement authentication and JWT infrastructure





  - [x] 3.1 Create JWT service for token generation and validation


    - Implement IJwtService interface with GenerateToken and ValidateToken methods
    - Configure JWT settings in appsettings.json (Secret, Issuer, Audience, Expiration)
    - Implement token generation with claims (sub, email, tenantId, role)
    - _Requirements: 2.1, 2.5_

  - [x] 3.2 Implement authentication service


    - Create IAuthService interface with Login and Register methods
    - Implement password hashing with BCrypt
    - Implement login logic with credential validation and tenant active check
    - Implement user registration with tenant assignment
    - _Requirements: 2.2, 2.5, 1.5_

  - [x] 3.3 Create authentication controller


    - Implement POST /api/auth/login endpoint
    - Implement POST /api/auth/register endpoint
    - Return JWT token with user and tenant information
    - _Requirements: 2.5_

- [x] 4. Implement tenant middleware and context




  - [x] 4.1 Create ITenantContext service


    - Define interface with GetTenantId, GetTenant, HasTenantAccess methods
    - Implement TenantContext service that reads from HttpContext.Items
    - Register as scoped service in DI container
    - _Requirements: 3.3_

  - [x] 4.2 Implement TenantMiddleware


    - Extract JWT token from Authorization header
    - Decode token and extract TenantId claim
    - Validate tenant exists and is active (AktifMi = true)
    - Attach TenantId and Tenant object to HttpContext.Items
    - Return 403 Forbidden if tenant is inactive or not found
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 1.5_

  - [x] 4.3 Register middleware in Program.cs


    - Add TenantMiddleware after authentication middleware
    - Configure JWT authentication with bearer token validation
    - _Requirements: 3.1_

- [x] 5. Implement repository layer with tenant filtering




  - [x] 5.1 Create base repository interface and implementation


    - Define IRepository<T> interface with CRUD methods
    - Implement TenantRepository<T> base class with automatic TenantId filtering
    - Create TenantFilter method that builds MongoDB filter with TenantId
    - Override GetAllAsync, FindAsync to apply tenant filter automatically
    - _Requirements: 3.5, 1.3_

  - [x] 5.2 Implement specific repositories


    - Create TenantRepository class extending TenantRepository<Tenant>
    - Create KullaniciRepository with FindByEmail method
    - Create EnvanterRepository with GetByIMEI and GetByDurum methods
    - Create IkinciElRepository with GetByIslemTipi method
    - Create ServisRepository with GetByDurum method
    - Create ServisIslemRepository with GetByServisKayitId method
    - _Requirements: 4.4, 5.4, 6.4_


  - [x] 5.3 Create MongoDB indexes

    - Create compound index on kullanicilar (tenantId, email) with unique constraint
    - Create compound index on envanter (tenantId, imei) with unique constraint
    - Create indexes on tenantId for all collections
    - Create indexes on durum, kategori, islemTipi fields for filtering
    - _Requirements: 1.1, 4.4_

- [x] 6. Implement service layer business logic





  - [x] 6.1 Create EnvanterService


    - Implement GetAllAsync, GetByIdAsync, GetByIMEIAsync methods
    - Implement GetByDurumAsync and GetByKategoriAsync filtering methods
    - Implement CreateAsync with DTO mapping and validation
    - Implement UpdateAsync and DeleteAsync methods
    - Implement CalculateTotalInventoryValueAsync for reporting
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 6.2 Create IkinciElService


    - Implement GetAllAsync and GetByIslemTipiAsync methods
    - Implement CreatePurchaseAsync for recording customer purchases (Alım)
    - Implement CreateSaleAsync for recording sales with warranty period (Satım)
    - Implement GetRemainingWarrantyDaysAsync to calculate warranty status
    - Link transactions to Envanter records via ÜrünID
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [x] 6.3 Create ServisService


    - Implement GetAllAsync and GetByDurumAsync for status filtering
    - Implement CreateAsync with initial status set to "Giriş"
    - Implement UpdateStatusAsync to transition between workflow states
    - Implement ApproveServiceAsync to set OnaylandıMı flag
    - Implement GetServiceOperationsAsync to retrieve related operations
    - Implement AddOperationAsync to log service operations with parts
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 6.4 Create TenantService


    - Implement GetTenantAsync to retrieve tenant by ID
    - Implement UpdateTenantAsync for admin users to update business info
    - Validate tenant active status
    - _Requirements: 1.4, 13.1, 13.2, 13.3_

  - [x] 6.5 Create NotificationService (mockup)


    - Define INotificationService interface with SendSmsAsync and SendEmailAsync
    - Implement mock notification service that logs to console
    - Create SendStatusNotificationAsync method triggered on status changes
    - _Requirements: 14.1, 14.2, 14.3, 14.4_

- [x] 7. Implement API controllers with endpoints




  - [x] 7.1 Create BaseController


    - Implement protected methods: GetTenantId, GetTenant, GetUserId, GetUserRole
    - Add [Authorize] attribute for authentication requirement
    - _Requirements: 3.3_

  - [x] 7.2 Create EnvanterController


    - Implement GET /api/envanter endpoint for listing all inventory
    - Implement GET /api/envanter/{id} endpoint
    - Implement GET /api/envanter/imei/{imei} endpoint
    - Implement GET /api/envanter/durum/{durum} endpoint for filtering
    - Implement POST /api/envanter endpoint for creating inventory items
    - Implement PUT /api/envanter/{id} endpoint for updates
    - Implement DELETE /api/envanter/{id} endpoint
    - _Requirements: 4.5, 8.1, 8.2, 8.3, 8.4, 8.5_

  - [x] 7.3 Create IkinciElController


    - Implement GET /api/ikinciel endpoint for listing transactions
    - Implement GET /api/ikinciel/{id} endpoint
    - Implement GET /api/ikinciel/tip/{tip} endpoint for filtering by type
    - Implement POST /api/ikinciel/alim endpoint for purchase recording
    - Implement POST /api/ikinciel/satis endpoint for sale recording
    - Implement GET /api/ikinciel/{id}/garanti endpoint for warranty info
    - _Requirements: 5.6, 9.1, 9.2, 9.3, 9.4, 9.5_

  - [x] 7.4 Create ServisController


    - Implement GET /api/servis endpoint for listing all service records
    - Implement GET /api/servis/{id} endpoint
    - Implement GET /api/servis/durum/{durum} endpoint for status filtering
    - Implement POST /api/servis endpoint for creating service records
    - Implement PUT /api/servis/{id}/durum endpoint for status updates
    - Implement PUT /api/servis/{id}/onayla endpoint for approval
    - Implement GET /api/servis/{id}/islemler endpoint for operations list
    - Implement POST /api/servis/{id}/islemler endpoint for adding operations
    - Integrate notification service on status changes
    - _Requirements: 6.5, 10.1, 10.2, 10.3, 10.4, 10.5, 11.1, 11.2, 11.3, 11.4, 11.5, 14.1, 14.5_



  - [x] 7.5 Create ReportController





    - Implement GET /api/reports/revenue endpoint with date range parameters
    - Implement GET /api/reports/inventory-value endpoint
    - Implement GET /api/reports/top-repairs endpoint for most repaired devices


    - Aggregate data from IkinciElIslem and ServisKaydi collections
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

  - [x] 7.6 Create TenantController





    - Implement GET /api/tenants/current endpoint for current tenant info
    - Implement PUT /api/tenants/current endpoint with [Authorize(Roles = "Admin")]
    - Return tenant information based on TenantId from context
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [x] 8. Implement global error handling






  - [x] 8.1 Create custom exception classes

    - Implement TenantNotFoundException
    - Implement UnauthorizedException
    - Implement ValidationException
    - Implement NotFoundException
    - Implement DuplicateResourceException
    - _Requirements: All error scenarios_

  - [x] 8.2 Create GlobalExceptionMiddleware


    - Catch all exceptions and map to appropriate HTTP status codes
    - Return consistent ApiError response structure
    - Log exceptions with details
    - Register middleware in Program.cs
    - _Requirements: All error scenarios_

- [x] 9. Set up frontend project structure













  - [x] 9.1 Initialize React/Vue SPA project







    - Create project with Vite or Create React App
    - Install dependencies: axios, react-router-dom, redux/pinia, UI library
    - Configure proxy for API calls during development
    - _Requirements: Frontend requirements_


  - [x] 9.2 Create authentication and API services

    - Implement axios configuration with base URL
    - Create axios interceptor for JWT token attachment
    - Create axios interceptor for 401 error handling and redirect
    - Implement authService with login, register, logout methods
    - Store JWT token in localStorage
    - _Requirements: 2.5_

  - [x] 9.3 Create common layout components




    - Implement Layout component with navigation
    - Implement Navbar with user info and logout
    - Implement Sidebar with menu items
    - Create protected route wrapper for authenticated pages
    - _Requirements: Frontend structure_
-

- [x] 10. Implement frontend inventory management module



  - [x] 10.1 Create EnvanterList component


    - Display inventory items in table/grid format
    - Show IMEI, Marka, Model, Durum, pricing columns
    - Implement filtering by Durum (Sıfır/2. El)
    - Implement filtering by Kategori (Alım/Satım Stok)
    - Add pagination for large datasets
    - _Requirements: 8.1, 8.2, 8.3_

  - [x] 10.2 Create EnvanterForm component


    - Create form with fields: Marka, Model, IMEI, Durum, Kategori, prices, stock
    - Implement form validation
    - Handle POST /api/envanter on submit
    - Show success/error notifications
    - _Requirements: 8.4, 8.5_

  - [x] 10.3 Create envanterService API client


    - Implement getAll, getById, getByDurum, create, update, delete methods
    - Handle API responses and errors
    - _Requirements: 4.5_

- [x] 11. Implement frontend second-hand transaction module





  - [x] 11.1 Create IkinciElList component


    - Display transactions with type, product, customer, date, price
    - Implement filtering by İşlemTipi (Alım/Satım)
    - Show warranty period for sales
    - Calculate and display remaining warranty days
    - _Requirements: 9.3, 9.5_


  - [x] 11.2 Create AlimForm component

    - Create form for purchase recording with customer info fields
    - Include fields: ÜrünID, customer name, phone, email, ID number, price
    - Link to inventory item selection
    - Handle POST /api/ikinciel/alim
    - _Requirements: 9.1, 5.4_

  - [x] 11.3 Create SatisForm component


    - Create form for sale recording with warranty period selection
    - Include fields: ÜrünID, customer info, price, warranty days
    - Handle POST /api/ikinciel/satis
    - _Requirements: 9.2, 5.5_

  - [x] 11.4 Create ikinciElService API client


    - Implement getAll, getByTip, createPurchase, createSale, getWarranty methods
    - _Requirements: 5.6_

- [x] 12. Implement frontend service tracking module





  - [x] 12.1 Create ServisTabs component


    - Implement tabbed interface with tabs: Giriş, Tespit, Onay Bekliyor, Tamamlandı, İade
    - Fetch service records filtered by status for each tab
    - Display count badge on each tab
    - _Requirements: 10.1, 10.2, 10.3_

  - [x] 12.2 Create ServisCard component


    - Display service record summary: customer, IMEI, fault description, technician
    - Show status badge with color coding
    - Add action buttons for status transitions
    - Implement drag-and-drop for status updates (optional)
    - _Requirements: 10.4, 10.5_

  - [x] 12.3 Create ServisDetail component


    - Display full service record details
    - Show list of all operations with dates and descriptions
    - Display total cost calculation (parts + labor)
    - Show approval status and button
    - Add notification toggle for customer updates
    - _Requirements: 11.1, 11.4, 11.5, 14.5_

  - [x] 12.4 Create IslemForm component


    - Create form for adding service operations
    - Include fields: İşlemTarihi, Açıklama, İşlemTipi, KullanılanYedekParça, Maliyet
    - Show spare parts dropdown when İşlemTipi is "Parça Değişimi"
    - Handle POST /api/servis/{id}/islemler
    - _Requirements: 11.2, 11.3_

  - [x] 12.5 Create servisService API client


    - Implement getAll, getByDurum, getById, create, updateStatus, approve methods
    - Implement getOperations, addOperation methods
    - _Requirements: 6.5, 7.5_

- [x] 13. Implement frontend reporting module





  - [x] 13.1 Create RevenueChart component


    - Display monthly/yearly revenue chart using chart library
    - Implement date range picker for filtering
    - Fetch data from GET /api/reports/revenue
    - Show separate lines for purchases and sales
    - _Requirements: 12.1, 12.4_

  - [x] 13.2 Create InventoryValue component


    - Display total inventory value metric
    - Fetch from GET /api/reports/inventory-value
    - Show breakdown by Durum (Sıfır/2. El)
    - _Requirements: 12.3_

  - [x] 13.3 Create TopRepairs component


    - Display table of most frequently repaired device models
    - Fetch from GET /api/reports/top-repairs
    - Show repair count for each model
    - _Requirements: 12.2_

  - [x] 13.4 Create Reports dashboard page


    - Combine all report components in a dashboard layout
    - Add export functionality for reports (optional)
    - _Requirements: 12.5_

- [x] 14. Implement frontend tenant settings module




  - [x] 14.1 Create TenantSettings component


    - Display tenant information: FirmaAdı, AbonelikTipi, BaşlangıçTarihi, AktifMi
    - Show editable form for Admin users
    - Show read-only view for Personel users
    - Handle PUT /api/tenants/current for updates
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [x] 15. Configure application startup and dependency injection





  - [x] 15.1 Configure Program.cs


    - Register MongoDB services and repositories
    - Register business services (Auth, Envanter, IkinciEl, Servis, Tenant, Notification)
    - Configure JWT authentication with bearer token validation
    - Add TenantMiddleware and GlobalExceptionMiddleware to pipeline
    - Configure CORS for frontend origin
    - Add Swagger/OpenAPI documentation
    - _Requirements: All_

  - [x] 15.2 Create appsettings.json configuration


    - Add MongoDB connection string
    - Add JWT settings (Secret, Issuer, Audience, ExpirationHours)
    - Add notification settings (mock providers)
    - Create appsettings.Development.json for local development
    - _Requirements: All_

- [x] 16. Create seed data and database initialization






  - Create database seeding script for initial tenant and admin user
  - Generate sample data for testing (inventory, services, transactions)
  - Create MongoDB initialization script with indexes
  - _Requirements: All_

- [x] 17. Add API documentation






  - Configure Swagger UI with JWT authentication support
  - Add XML comments to controllers and models
  - Document all endpoints with request/response examples
  - _Requirements: All_

- [x] 18. Implement logging and monitoring






  - Configure Serilog for structured logging
  - Log authentication attempts and failures
  - Log tenant access and data queries
  - Add performance logging for slow queries
  - _Requirements: All_
