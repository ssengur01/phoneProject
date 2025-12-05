using MongoDB.Driver;
using MTYS.API.Models;

namespace MTYS.API.Data;

/// <summary>
/// Script to check and display user roles in the database
/// </summary>
public class CheckUserRoles
{
    private readonly IMongoDbContext _context;
    private readonly ILogger<CheckUserRoles> _logger;

    public CheckUserRoles(IMongoDbContext context, ILogger<CheckUserRoles> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task ExecuteAsync()
    {
        _logger.LogInformation("=== Checking User Roles ===");

        var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");
        var users = await kullaniciCollection.Find(_ => true).ToListAsync();

        _logger.LogInformation($"Found {users.Count} users in database:");

        foreach (var user in users)
        {
            _logger.LogInformation($"Email: {user.Email}, Role: {user.Rol}, Name: {user.Ad} {user.Soyad}");
        }

        _logger.LogInformation("=== End of User Roles Check ===");
    }
}
