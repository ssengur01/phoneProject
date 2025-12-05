using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// User management controller for tenant-specific users
/// </summary>
[Authorize(Roles = "Admin,Teknisyen")]
[Route("api/[controller]")]
public class KullaniciManagementController : BaseController
{
    private readonly IKullaniciManagementService _kullaniciManagementService;
    private readonly ILogger<KullaniciManagementController> _logger;

    public KullaniciManagementController(
        IKullaniciManagementService kullaniciManagementService,
        ILogger<KullaniciManagementController> logger)
    {
        _kullaniciManagementService = kullaniciManagementService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all users for the current tenant
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<Kullanici>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Kullanici>>> GetAll()
    {
        try
        {
            var users = await _kullaniciManagementService.GetAllAsync();
            // Remove password from response
            var usersWithoutPassword = users.Select(u => new
            {
                u.Id,
                u.TenantId,
                u.Ad,
                u.Soyad,
                u.Email,
                u.Rol,
                u.OlusturmaTarihi
            });
            return Ok(usersWithoutPassword);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving users for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Kullanıcı listesi yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves a specific user by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(Kullanici), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Kullanici>> GetById(string id)
    {
        try
        {
            var user = await _kullaniciManagementService.GetByIdAsync(id);
            if (user == null)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı" });
            }
            // Remove password from response
            var userWithoutPassword = new
            {
                user.Id,
                user.TenantId,
                user.Ad,
                user.Soyad,
                user.Email,
                user.Rol,
                user.OlusturmaTarihi
            };
            return Ok(userWithoutPassword);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving user {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Kullanıcı yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Creates a new user
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(Kullanici), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<Kullanici>> Create([FromBody] KullaniciCreateDto dto)
    {
        try
        {
            var user = await _kullaniciManagementService.CreateAsync(dto);
            // Remove password from response
            var userWithoutPassword = new
            {
                user.Id,
                user.TenantId,
                user.Ad,
                user.Soyad,
                user.Email,
                user.Rol,
                user.OlusturmaTarihi
            };
            return CreatedAtAction(nameof(GetById), new { id = user.Id }, userWithoutPassword);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create user for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating user for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Kullanıcı oluşturulurken hata oluştu" });
        }
    }

    /// <summary>
    /// Updates an existing user
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Update(string id, [FromBody] KullaniciUpdateDto dto)
    {
        try
        {
            var success = await _kullaniciManagementService.UpdateAsync(id, dto);
            if (!success)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update user {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating user {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Kullanıcı güncellenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Deletes a user
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Delete(string id)
    {
        try
        {
            var success = await _kullaniciManagementService.DeleteAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting user {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Kullanıcı silinirken hata oluştu" });
        }
    }
}
