using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;

namespace MTYS.API.Controllers;

/// <summary>
/// Temporary controller for user role management
/// This should be removed or secured in production
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class UserRoleManagementController : ControllerBase
{
    private readonly IMongoDbContext _context;
    private readonly ILogger<UserRoleManagementController> _logger;

    public UserRoleManagementController(IMongoDbContext context, ILogger<UserRoleManagementController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Get all users with their current roles
    /// </summary>
    [HttpGet("users")]
    public async Task<ActionResult> GetAllUsers()
    {
        var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");
        var users = await kullaniciCollection.Find(_ => true).ToListAsync();

        var userList = users.Select(u => new
        {
            id = u.Id,
            email = u.Email,
            ad = u.Ad,
            soyad = u.Soyad,
            rol = u.Rol,
            tenantId = u.TenantId
        });

        return Ok(userList);
    }

    /// <summary>
    /// Update a user's role
    /// </summary>
    [HttpPut("users/{userId}/role")]
    public async Task<ActionResult> UpdateUserRole(string userId, [FromBody] UpdateRoleRequest request)
    {
        if (string.IsNullOrEmpty(request.Role))
        {
            return BadRequest(new { message = "Role is required" });
        }

        var validRoles = new[] { "Admin", "Personel", "Teknisyen" };
        if (!validRoles.Contains(request.Role))
        {
            return BadRequest(new { message = $"Invalid role. Must be one of: {string.Join(", ", validRoles)}" });
        }

        var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");
        
        var filter = Builders<Kullanici>.Filter.Eq(u => u.Id, userId);
        var update = Builders<Kullanici>.Update.Set(u => u.Rol, request.Role);
        
        var result = await kullaniciCollection.UpdateOneAsync(filter, update);

        if (result.MatchedCount == 0)
        {
            return NotFound(new { message = "User not found" });
        }

        _logger.LogInformation($"Updated user {userId} role to {request.Role}");

        return Ok(new { message = $"User role updated to {request.Role}" });
    }

    /// <summary>
    /// Bulk update user roles based on email patterns
    /// </summary>
    [HttpPost("bulk-update-roles")]
    public async Task<ActionResult> BulkUpdateRoles()
    {
        var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");
        var users = await kullaniciCollection.Find(_ => true).ToListAsync();

        int updatedCount = 0;
        var updates = new List<string>();

        foreach (var user in users)
        {
            string newRole = DetermineRoleFromEmail(user.Email);
            
            if (user.Rol != newRole)
            {
                var filter = Builders<Kullanici>.Filter.Eq(u => u.Id, user.Id);
                var update = Builders<Kullanici>.Update.Set(u => u.Rol, newRole);
                
                await kullaniciCollection.UpdateOneAsync(filter, update);
                updatedCount++;
                updates.Add($"{user.Email}: {user.Rol} -> {newRole}");
                
                _logger.LogInformation($"Updated user {user.Email}: {user.Rol} -> {newRole}");
            }
        }

        return Ok(new
        {
            message = $"Updated {updatedCount} users",
            updates = updates
        });
    }

    private string DetermineRoleFromEmail(string email)
    {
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
        
        return "Admin"; // Default
    }
}

public class UpdateRoleRequest
{
    public string Role { get; set; } = string.Empty;
}
