using MongoDB.Driver;
using MTYS.API.Models;

namespace MTYS.API.Data;

public static class DatabaseInitializer
{
    public static async Task InitializeDatabaseAsync(IServiceProvider serviceProvider, ILogger logger)
    {
        try
        {
            logger.LogInformation("Initializing database...");

            // Initialize indexes
            var indexInitializer = serviceProvider.GetRequiredService<MongoDbIndexInitializer>();
            await indexInitializer.InitializeIndexesAsync();
            logger.LogInformation("Database indexes created successfully");

            // Run migrations
            var context = serviceProvider.GetRequiredService<IMongoDbContext>();
            await RunMigrationsAsync(context, logger);

            // Seed data
            var seederLogger = serviceProvider.GetService<ILogger<DatabaseSeeder>>();
            var seeder = new DatabaseSeeder(context, seederLogger);
            await seeder.SeedAsync();
            logger.LogInformation("Database seeding completed successfully");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while initializing the database");
            throw;
        }
    }

    private static async Task RunMigrationsAsync(IMongoDbContext context, ILogger logger)
    {
        logger.LogInformation("Running database migrations...");

        // Migration: Add BitisTarihi to existing tenants
        await AddBitisTarihiToTenantsAsync(context, logger);

        logger.LogInformation("Database migrations completed");
    }

    private static async Task AddBitisTarihiToTenantsAsync(IMongoDbContext context, ILogger logger)
    {
        try
        {
            var tenantsCollection = context.GetCollection<Tenant>("tenants");
            
            // Find tenants without BitisTarihi
            var filter = Builders<Tenant>.Filter.Exists(t => t.BitisTarihi, false);
            var tenantsWithoutBitisTarihi = await tenantsCollection.Find(filter).ToListAsync();

            if (tenantsWithoutBitisTarihi.Count == 0)
            {
                logger.LogInformation("All tenants already have BitisTarihi field");
                return;
            }

            logger.LogInformation($"Adding BitisTarihi to {tenantsWithoutBitisTarihi.Count} tenants");

            foreach (var tenant in tenantsWithoutBitisTarihi)
            {
                // Set BitisTarihi based on subscription type
                DateTime bitisTarihi;
                switch (tenant.AbonelikTipi?.ToLower())
                {
                    case "basic":
                        bitisTarihi = tenant.BaşlangıçTarihi.AddMonths(1);
                        break;
                    case "premium":
                        bitisTarihi = tenant.BaşlangıçTarihi.AddMonths(6);
                        break;
                    case "enterprise":
                        bitisTarihi = tenant.BaşlangıçTarihi.AddYears(1);
                        break;
                    default:
                        bitisTarihi = tenant.BaşlangıçTarihi.AddMonths(3);
                        break;
                }

                var update = Builders<Tenant>.Update.Set(t => t.BitisTarihi, bitisTarihi);
                await tenantsCollection.UpdateOneAsync(t => t.Id == tenant.Id, update);
            }

            logger.LogInformation($"Successfully added BitisTarihi to {tenantsWithoutBitisTarihi.Count} tenants");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error adding BitisTarihi to tenants");
        }
    }
}
