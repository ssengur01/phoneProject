using MongoDB.Driver;
using MTYS.API.Models;

namespace MTYS.API.Data;

public static class FixTenantDates
{
    public static async Task FixDatesAsync(IMongoDbContext context, ILogger logger)
    {
        try
        {
            logger.LogInformation("Fixing tenant dates...");
            
            var tenantsCollection = context.GetCollection<Tenant>("tenants");
            
            // Önce tüm tenantları listele
            var allTenants = await tenantsCollection.Find(_ => true).ToListAsync();
            logger.LogInformation("Found {Count} tenants in database", allTenants.Count);
            
            foreach (var tenant in allTenants)
            {
                logger.LogInformation("Tenant: Id={Id}, Name={Name}, Start={Start}, End={End}", 
                    tenant.Id, tenant.FirmaAdı, tenant.BaşlangıçTarihi, tenant.BitisTarihi);
            }
            
            // TechMobile İstanbul için tarihleri düzelt (contains kullanarak)
            var techMobileTenant = allTenants.FirstOrDefault(t => 
                t.FirmaAdı != null && t.FirmaAdı.Contains("TechMobile"));
            
            if (techMobileTenant != null)
            {
                logger.LogInformation("Found TechMobile tenant: {Name}", techMobileTenant.FirmaAdı);
                
                // Doğru tarihler: 13.05.2025 ve 20.11.2025
                var correctStartDate = new DateTime(2025, 5, 13, 0, 0, 0, DateTimeKind.Utc);
                var correctEndDate = new DateTime(2025, 11, 20, 0, 0, 0, DateTimeKind.Utc);
                
                var update = Builders<Tenant>.Update
                    .Set(t => t.BaşlangıçTarihi, correctStartDate)
                    .Set(t => t.BitisTarihi, correctEndDate);
                
                var result = await tenantsCollection.UpdateOneAsync(
                    t => t.Id == techMobileTenant.Id,
                    update
                );
                
                logger.LogInformation("Update result: Matched={Matched}, Modified={Modified}", 
                    result.MatchedCount, result.ModifiedCount);
                logger.LogInformation("Fixed dates for {Name}: Start={StartDate}, End={EndDate}", 
                    techMobileTenant.FirmaAdı, correctStartDate, correctEndDate);
            }
            else
            {
                logger.LogWarning("TechMobile tenant not found in database");
            }
            
            logger.LogInformation("Tenant dates fix completed");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fixing tenant dates");
            throw;
        }
    }
}
