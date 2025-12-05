# Database Initialization Guide

## Overview

The MTYS API includes an automatic database initialization system that:
1. Creates all required MongoDB indexes for optimal query performance
2. Seeds the database with sample data for development and testing

## Components

### 1. MongoDbIndexInitializer
**Location**: `Data/MongoDbIndexInitializer.cs`

Creates indexes for all collections to ensure:
- Fast queries with tenant filtering
- Unique constraints on critical fields (email, IMEI)
- Efficient sorting and filtering operations

### 2. DatabaseSeeder
**Location**: `Data/DatabaseSeeder.cs`

Populates the database with realistic sample data:
- 3 tenant companies
- 2 users per tenant (Admin and Staff)
- 15-20 inventory items per tenant
- 10-15 second-hand transactions per tenant
- 12-18 service records per tenant
- 1-4 operations per service record

### 3. DatabaseInitializer
**Location**: `Data/DatabaseInitializer.cs`

Orchestrates the initialization process:
- Runs index creation
- Executes data seeding
- Handles errors gracefully
- Logs all operations

## Automatic Initialization

The database initialization runs automatically when the application starts:

```csharp
// In Program.cs
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    
    await DatabaseInitializer.InitializeDatabaseAsync(services, logger);
}
```

### Behavior

- **First Run**: Creates indexes and seeds data
- **Subsequent Runs**: Skips seeding if data exists (idempotent)
- **Index Creation**: Always runs to ensure indexes exist
- **Error Handling**: Logs errors but allows application to start

## Manual Database Reset

### Using PowerShell (Windows)

```powershell
.\Scripts\reset-database.ps1
```

With custom connection:
```powershell
.\Scripts\reset-database.ps1 -ConnectionString "mongodb://localhost:27017" -DatabaseName "mtys"
```

### Using Bash (Linux/Mac)

```bash
chmod +x Scripts/reset-database.sh
./Scripts/reset-database.sh
```

With custom connection:
```bash
./Scripts/reset-database.sh "mongodb://localhost:27017" "mtys"
```

### Using MongoDB Shell Directly

```bash
mongosh mongodb://localhost:27017
use mtys
db.dropDatabase()
```

Then restart the application to trigger reseeding.

## Configuration

### MongoDB Connection

Configure in `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "MongoDB": "mongodb://localhost:27017"
  },
  "MongoDbSettings": {
    "DatabaseName": "mtys"
  }
}
```

### Development vs Production

**Development** (`appsettings.Development.json`):
- Automatic seeding enabled
- Sample data included
- Verbose logging

**Production** (`appsettings.json`):
- Consider disabling automatic seeding
- Use proper tenant onboarding
- Implement data migration strategy

## Seeded Data Details

See `Data/SEED_DATA_README.md` for complete details on:
- Login credentials for test users
- Data structure and quantities
- Sample data characteristics
- Testing scenarios

## Index Strategy

### Tenant Isolation
All collections have indexes on `tenantId` to ensure:
- Fast tenant-specific queries
- Efficient data isolation
- Scalable multi-tenant architecture

### Unique Constraints
- `kullanicilar`: Unique (tenantId, email)
- `envanter`: Unique (tenantId, imei)

### Query Optimization
- Compound indexes for common filter combinations
- Descending date indexes for recent-first queries
- Foreign key indexes for relationship lookups

## Performance Considerations

### Index Creation
- Runs asynchronously on startup
- May take a few seconds on first run
- Subsequent runs are fast (indexes already exist)

### Data Seeding
- Only runs if database is empty
- Takes 2-5 seconds to seed all data
- Uses fixed random seed for reproducibility

### Production Recommendations
1. Create indexes before deploying
2. Disable automatic seeding in production
3. Use database migrations for schema changes
4. Monitor index usage and performance

## Troubleshooting

### Issue: Indexes not created
**Solution**: Check MongoDB connection and permissions

### Issue: Duplicate key errors during seeding
**Solution**: Drop database and restart application

### Issue: Seeding takes too long
**Solution**: Check MongoDB performance and network latency

### Issue: Application starts but no data
**Solution**: Check logs for seeding errors, verify MongoDB is running

## Monitoring

Check application logs for initialization status:

```
[Information] Initializing database...
[Information] Database indexes created successfully
[Information] Starting database seeding...
[Information] Seeded 3 tenants
[Information] Seeded 6 users
[Information] Seeded 52 inventory items
[Information] Seeded 38 second-hand transactions
[Information] Seeded 45 service records
[Information] Seeded 112 service operations
[Information] Database seeding completed successfully
```

## Development Workflow

1. **Initial Setup**
   ```bash
   # Start MongoDB
   mongod
   
   # Run application
   dotnet run
   ```

2. **Reset Data**
   ```bash
   # Stop application
   # Run reset script
   .\Scripts\reset-database.ps1
   
   # Restart application
   dotnet run
   ```

3. **Test with Seeded Data**
   - Use credentials from SEED_DATA_README.md
   - Test multi-tenant isolation
   - Verify business workflows

## Future Enhancements

Consider implementing:
- Database migration system (e.g., FluentMigrator)
- Configurable seed data quantities
- Custom seed data profiles (minimal, standard, extensive)
- Seed data versioning
- Production data anonymization tools
