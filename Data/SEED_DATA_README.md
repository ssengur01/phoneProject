# Database Seed Data Documentation

## Overview

The database seeding system automatically initializes the MongoDB database with sample data for testing and development purposes. The seeding process runs automatically on application startup if the database is empty.

## Seeded Data Structure

### Tenants (3 tenants)

1. **TechMobile İstanbul**
   - Subscription: Premium
   - Active: Yes
   - Started: 6 months ago

2. **Ankara Telefon Merkezi**
   - Subscription: Basic
   - Active: Yes
   - Started: 3 months ago

3. **İzmir Mobile Service**
   - Subscription: Enterprise
   - Active: Yes
   - Started: 1 year ago

### Users (2 per tenant = 6 total)

Each tenant has:
- **Admin User**
  - Email: `admin@{tenantname}.com`
  - Password: `Admin123!`
  - Role: Admin

- **Staff User**
  - Email: `personel@{tenantname}.com`
  - Password: `Personel123!`
  - Role: Personel

#### Example Login Credentials

**TechMobile İstanbul:**
- Admin: `admin@techmobileistanbul.com` / `Admin123!`
- Staff: `personel@techmobileistanbul.com` / `Personel123!`

**Ankara Telefon Merkezi:**
- Admin: `admin@ankaratelefonmerkezi.com` / `Admin123!`
- Staff: `personel@ankaratelefonmerkezi.com` / `Personel123!`

**İzmir Mobile Service:**
- Admin: `admin@izmirmobileservice.com` / `Admin123!`
- Staff: `personel@izmirmobileservice.com` / `Personel123!`

### Inventory (15-20 items per tenant)

Each tenant gets a random selection of:
- **Brands**: Apple, Samsung, Xiaomi, Huawei, Oppo
- **Models**: Various models per brand (iPhone 14 Pro, Galaxy S23, etc.)
- **Condition**: 60% new (Sıfır), 40% second-hand (2. El)
- **Category**: 70% sales stock (Satım Stok), 30% purchase (Alım)
- **Pricing**: Realistic pricing based on condition
- **Stock**: 1-5 units per item
- **IMEI**: Randomly generated 15-digit numbers

### Second-Hand Transactions (10-15 per tenant)

- **Types**: 50% purchases (Alım), 50% sales (Satım)
- **Customer Info**: Randomly generated Turkish names, phone numbers, emails, ID numbers
- **Warranty**: Sales include warranty period (30-365 days)
- **Dates**: Transactions spread over last 150 days
- **Linked**: Each transaction linked to a second-hand inventory item

### Service Records (12-18 per tenant)

- **Statuses**: Distributed across all workflow states (Giriş, Tespit, Onay, Tamam, İade)
- **Common Issues**:
  - Broken screen
  - Swollen battery
  - Not charging
  - Won't turn on
  - Camera not working
  - No sound
  - Touchscreen issues
  - Water damage
  - Software problems
  - Back cover broken
- **Technicians**: Assigned to 80% of records
- **Pricing**: 70% have price quotes (200-2000 TL)
- **Approval**: Completed services are approved
- **Dates**: Records spread over last 120 days

### Service Operations (1-4 per service record)

Each service record (except those in "Giriş" status) has operations:
- **Types**:
  - Part Replacement (Parça Değişimi)
  - Software (Yazılım)
  - Testing (Test)
- **Descriptions**: Realistic operation descriptions per type
- **Costs**: 
  - Part replacements: 100-1500 TL
  - Software/Testing: 50-300 TL
- **Spare Parts**: Linked for part replacement operations

## Database Indexes

The following indexes are automatically created:

### Tenants Collection
- `firmaAdi` (ascending)

### Kullanıcılar Collection
- `tenantId + email` (compound, unique)
- `email` (ascending)
- `tenantId` (ascending)

### Envanter Collection
- `tenantId + imei` (compound, unique)
- `tenantId` (ascending)
- `tenantId + durum` (compound)
- `tenantId + kategori` (compound)

### İkinciElİşlemler Collection
- `tenantId` (ascending)
- `tenantId + islemTarihi` (compound, descending date)
- `tenantId + urunId` (compound)
- `tenantId + islemTipi` (compound)

### ServisKayıtları Collection
- `tenantId` (ascending)
- `tenantId + durum` (compound)
- `tenantId + cihazImei` (compound)
- `tenantId + kayitTarihi` (compound, descending date)

### Servisİşlemleri Collection
- `tenantId` (ascending)
- `tenantId + servisKayitId` (compound)
- `tenantId + islemTipi` (compound)

## How It Works

1. **Automatic Execution**: The seeding runs automatically when the application starts
2. **Idempotent**: If data already exists, seeding is skipped
3. **Logging**: All seeding operations are logged for monitoring
4. **Error Handling**: Errors are logged but don't prevent application startup

## Manual Seeding

To manually trigger seeding:

1. Drop the database or clear all collections
2. Restart the application
3. The seeder will detect empty database and populate it

## Customization

To modify seed data:
- Edit `Data/DatabaseSeeder.cs`
- Adjust quantities, data ranges, or add new data types
- The seeder uses a fixed random seed (42) for reproducibility

## Testing with Seed Data

Use the seeded credentials to test:
1. Multi-tenant isolation (data separation between tenants)
2. Role-based access (Admin vs Personel permissions)
3. Business workflows (inventory, transactions, service tracking)
4. Reporting features (revenue, inventory value, top repairs)

## Production Considerations

**Important**: This seeding is for development/testing only!

For production:
- Disable automatic seeding
- Use proper tenant onboarding process
- Implement secure password policies
- Use real customer data with proper consent
