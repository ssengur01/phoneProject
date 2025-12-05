using MongoDB.Driver;
using MTYS.API.Models;

namespace MTYS.API.Data;

/// <summary>
/// Script to update user roles based on email patterns
/// This is a one-time migration script
/// </summary>
public class UpdateUserRolesScript
{
    private readonly IMongoDbContext _context;
    private readonly ILogger<UpdateUserRolesScript> _logger;

    public UpdateUserRolesScript(IMongoDbContext context, ILogger<UpdateUserRolesScript> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task ExecuteAsync()
    {
        _logger.LogInformation("=== Starting User Roles Update ===");

        var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");
        var users = await kullaniciCollection.Find(_ => true).ToListAsync();

        _logger.LogInformation($"Found {users.Count} users to process");

        int updatedCount = 0;

        foreach (var user in users)
        {
            string newRole = DetermineRoleFromEmail(user.Email);
            
            if (user.Rol != newRole)
            {
                _logger.LogInformation($"Updating user {user.Email}: {user.Rol} -> {newRole}");
                
                var filter = Builders<Kullanici>.Filter.Eq(u => u.Id, user.Id);
                var update = Builders<Kullanici>.Update.Set(u => u.Rol, newRole);
                
                await kullaniciCollection.UpdateOneAsync(filter, update);
                updatedCount++;
            }
            else
            {
                _logger.LogInformation($"User {user.Email} already has correct role: {user.Rol}");
            }
        }

        _logger.LogInformation($"=== User Roles Update Complete: {updatedCount} users updated ===");
    }

    private string DetermineRoleFromEmail(string email)
    {
        // Determine role based on email pattern
        // You can customize this logic based on your needs
        
        if (email.Contains("admin", StringComparison.OrdinalIgnoreCase))
        {
            return "Admin";
        }
        else if (email.Contains("personel", StringComparison.OrdinalIgnoreCase) || 
                 email.Contains("personnel", StringComparison.OrdinalIgnoreCase))
        {
            return "Personel";
        }
        else if (email.Contains("teknisyen", StringComparison.OrdinalIgnoreCase) || 
                 email.Contains("technician", StringComparison.OrdinalIgnoreCase) ||
                 email.Contains("teknik", StringComparison.OrdinalIgnoreCase))
        {
            return "Teknisyen";
        }
        
        // Default to Admin if no pattern matches
        // You might want to change this to "Personel" or prompt for manual assignment
        return "Admin";
    }
}
