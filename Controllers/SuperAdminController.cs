using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Super Admin controller for managing all tenants (SaaS management)
/// </summary>
[Authorize(Roles = "SuperAdmin")]
[Route("api/[controller]")]
[ApiController]
public class SuperAdminController : ControllerBase
{
    private readonly ITenantService _tenantService;
    private readonly ILogger<SuperAdminController> _logger;

    public SuperAdminController(ITenantService tenantService, ILogger<SuperAdminController> logger)
    {
        _tenantService = tenantService;
        _logger = logger;
    }

    /// <summary>
    /// Get all tenants with subscription details
    /// </summary>
    [HttpGet("tenants")]
    [ProducesResponseType(typeof(IEnumerable<TenantDetailDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TenantDetailDto>>> GetAllTenants()
    {
        try
        {
            var tenants = await _tenantService.GetAllTenantsAsync();
            var tenantDetails = tenants.Select(t => new TenantDetailDto
            {
                Id = t.Id,
                FirmaAdi = t.FirmaAdı,
                AbonelikTipi = t.AbonelikTipi,
                AktifMi = t.AktifMi,
                BaslangicTarihi = t.BaşlangıçTarihi,
                BitisTarihi = t.BitisTarihi,
                FaturaAdresi = t.FaturaAdresi,
                VergiNo = t.VergiNo,
                KalanGun = t.BitisTarihi.HasValue 
                    ? (int)(t.BitisTarihi.Value - DateTime.UtcNow).TotalDays 
                    : 0,
                SureDoluyorMu = t.BitisTarihi.HasValue 
                    && (t.BitisTarihi.Value - DateTime.UtcNow).TotalDays <= 30
                    && (t.BitisTarihi.Value - DateTime.UtcNow).TotalDays > 0
            }).OrderBy(t => t.KalanGun).ToList();

            return Ok(tenantDetails);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving all tenants");
            return StatusCode(500, new { message = "Tenant'lar yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Get tenant by ID
    /// </summary>
    [HttpGet("tenants/{id}")]
    [ProducesResponseType(typeof(Tenant), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Tenant>> GetTenantById(string id)
    {
        try
        {
            var tenant = await _tenantService.GetByIdAsync(id);
            if (tenant == null)
            {
                return NotFound(new { message = "Tenant bulunamadı" });
            }
            return Ok(tenant);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving tenant {Id}", id);
            return StatusCode(500, new { message = "Tenant yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Create new tenant
    /// </summary>
    [HttpPost("tenants")]
    [ProducesResponseType(typeof(Tenant), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<Tenant>> CreateTenant([FromBody] TenantCreateDto dto)
    {
        try
        {
            var tenant = await _tenantService.CreateTenantAsync(dto);
            return CreatedAtAction(nameof(GetTenantById), new { id = tenant.Id }, tenant);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create tenant");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating tenant");
            return StatusCode(500, new { message = "Tenant oluşturulurken hata oluştu" });
        }
    }

    /// <summary>
    /// Update tenant
    /// </summary>
    [HttpPut("tenants/{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> UpdateTenant(string id, [FromBody] TenantUpdateAdminDto dto)
    {
        try
        {
            var success = await _tenantService.UpdateTenantAdminAsync(id, dto);
            if (!success)
            {
                return NotFound(new { message = "Tenant bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating tenant {Id}", id);
            return StatusCode(500, new { message = "Tenant güncellenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Activate/Deactivate tenant
    /// </summary>
    [HttpPatch("tenants/{id}/status")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> UpdateTenantStatus(string id, [FromBody] TenantStatusDto dto)
    {
        try
        {
            var success = await _tenantService.UpdateTenantStatusAsync(id, dto.AktifMi);
            if (!success)
            {
                return NotFound(new { message = "Tenant bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating tenant status {Id}", id);
            return StatusCode(500, new { message = "Tenant durumu güncellenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Extend tenant subscription
    /// </summary>
    [HttpPost("tenants/{id}/extend")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> ExtendSubscription(string id, [FromBody] ExtendSubscriptionDto dto)
    {
        try
        {
            var success = await _tenantService.ExtendSubscriptionAsync(id, dto.Months);
            if (!success)
            {
                return NotFound(new { message = "Tenant bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error extending subscription for tenant {Id}", id);
            return StatusCode(500, new { message = "Abonelik uzatılırken hata oluştu" });
        }
    }

    /// <summary>
    /// Get dashboard statistics
    /// </summary>
    [HttpGet("dashboard/stats")]
    [ProducesResponseType(typeof(SuperAdminStatsDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<SuperAdminStatsDto>> GetDashboardStats()
    {
        try
        {
            var stats = await _tenantService.GetSuperAdminStatsAsync();
            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving dashboard stats");
            return StatusCode(500, new { message = "İstatistikler yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Get all users for a specific tenant
    /// </summary>
    [HttpGet("tenants/{id}/users")]
    [ProducesResponseType(typeof(IEnumerable<TenantUserDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IEnumerable<TenantUserDto>>> GetTenantUsers(string id)
    {
        try
        {
            var users = await _tenantService.GetTenantUsersAsync(id);
            return Ok(users);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving users for tenant {Id}", id);
            return StatusCode(500, new { message = "Kullanıcılar yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Update user email and/or password
    /// </summary>
    [HttpPatch("users/{userId}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> UpdateUser(string userId, [FromBody] UpdateUserDto dto)
    {
        try
        {
            var success = await _tenantService.UpdateUserAsync(userId, dto);
            if (!success)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating user {UserId}", userId);
            return StatusCode(500, new { message = "Kullanıcı güncellenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Delete user
    /// </summary>
    [HttpDelete("users/{userId}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> DeleteUser(string userId)
    {
        try
        {
            var success = await _tenantService.DeleteUserAsync(userId);
            if (!success)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting user {UserId}", userId);
            return StatusCode(500, new { message = "Kullanıcı silinirken hata oluştu" });
        }
    }

    /// <summary>
    /// Delete tenant and all associated users
    /// </summary>
    [HttpDelete("tenants/{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> DeleteTenant(string id)
    {
        try
        {
            var success = await _tenantService.DeleteTenantAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Tenant bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting tenant {Id}", id);
            return StatusCode(500, new { message = "Tenant silinirken hata oluştu" });
        }
    }
}
