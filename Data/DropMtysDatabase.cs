using MongoDB.Driver;

namespace MTYS.API.Data;

public static class DropMtysDatabase
{
    public static async Task DropAsync(ILogger logger)
    {
        try
        {
            logger.LogInformation("Dropping 'mtys' database...");
            
            var client = new MongoClient("mongodb://localhost:27017");
            await client.DropDatabaseAsync("mtys");
            
            logger.LogInformation("Successfully dropped 'mtys' database");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error dropping 'mtys' database");
        }
    }
}
