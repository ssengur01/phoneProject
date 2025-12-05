using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;

namespace MTYS.API.Controllers;

/// <summary>
/// Setup controller for initial system configuration
/// </summary>
[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
public class SetupController : ControllerBase
{
    private readonly IMongoDbContext _context;
    private readonly ILogger<SetupController> _logger;

    public SetupController(
        IMongoDbContext context,
        ILogger<SetupController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Check if SuperAdmin exists and get details
    /// </summary>
    [HttpGet("check-superadmin")]
    public async Task<ActionResult> CheckSuperAdmin()
    {
        try
        {
            var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");

            var superAdmin = await kullaniciCollection
                .Find(u => u.Rol == "SuperAdmin")
                .FirstOrDefaultAsync();
            
            if (superAdmin == null)
            {
                return Ok(new { exists = false, message = "SuperAdmin kullanıcısı bulunamadı" });
            }

            return Ok(new
            {
                exists = true,
                email = superAdmin.Email,
                ad = superAdmin.Ad,
                soyad = superAdmin.Soyad,
                rol = superAdmin.Rol,
                tenantId = superAdmin.TenantId,
                hasPassword = !string.IsNullOrEmpty(superAdmin.Şifre)
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking SuperAdmin user");
            return StatusCode(500, new { message = "SuperAdmin kontrolü sırasında hata oluştu" });
        }
    }

    /// <summary>
    /// Delete SuperAdmin user (for testing/reset purposes)
    /// </summary>
    [HttpDelete("delete-superadmin")]
    public async Task<ActionResult> DeleteSuperAdmin()
    {
        try
        {
            var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");

            var result = await kullaniciCollection
                .DeleteManyAsync(u => u.Rol == "SuperAdmin");
            
            _logger.LogInformation("Deleted {Count} SuperAdmin users", result.DeletedCount);

            return Ok(new
            {
                message = $"{result.DeletedCount} SuperAdmin kullanıcısı silindi",
                deletedCount = result.DeletedCount
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting SuperAdmin user");
            return StatusCode(500, new { message = "SuperAdmin silinirken hata oluştu" });
        }
    }

    /// <summary>
    /// Create SuperAdmin user (only works if no SuperAdmin exists)
    /// </summary>
    [HttpPost("create-superadmin")]
    public async Task<ActionResult> CreateSuperAdmin([FromBody] CreateSuperAdminRequest request)
    {
        try
        {
            var kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");

            // Check if SuperAdmin already exists with this email
            var existingSuperAdmin = await kullaniciCollection
                .Find(u => u.Email == request.Email)
                .FirstOrDefaultAsync();
            
            if (existingSuperAdmin != null)
            {
                // Delete existing SuperAdmin to recreate
                await kullaniciCollection.DeleteOneAsync(u => u.Email == request.Email);
                _logger.LogInformation("Deleted existing SuperAdmin with email: {Email}", request.Email);
            }

            // Create SuperAdmin user
            var superAdmin = new Kullanici
            {
                Ad = request.Ad,
                Soyad = request.Soyad,
                Email = request.Email,
                Şifre = BCrypt.Net.BCrypt.HashPassword(request.Sifre),
                Rol = "SuperAdmin",
                TenantId = null, // SuperAdmin has no tenant
                OlusturmaTarihi = DateTime.UtcNow
            };

            await kullaniciCollection.InsertOneAsync(superAdmin);

            _logger.LogInformation("SuperAdmin user created: {Email}", request.Email);

            return Ok(new
            {
                message = "SuperAdmin kullanıcısı başarıyla oluşturuldu",
                email = request.Email,
                rol = "SuperAdmin"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating SuperAdmin user");
            return StatusCode(500, new { message = "SuperAdmin oluşturulurken hata oluştu" });
        }
    }
}

public class CreateSuperAdminRequest
{
    public string Ad { get; set; } = "Super";
    public string Soyad { get; set; } = "Admin";
    public string Email { get; set; } = "superadmin@mtys.com";
    public string Sifre { get; set; } = "SuperAdmin123!";
}
