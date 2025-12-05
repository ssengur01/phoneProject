using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Tenant management controller for business profile and settings
/// </summary>
[Authorize]
[Route("api/tenants")]
public class TenantController : BaseController
{
    private readonly ITenantService _tenantService;
    private readonly ILogger<TenantController> _logger;

    public TenantController(ITenantService tenantService, ILogger<TenantController> logger)
    {
        _tenantService = tenantService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves the current tenant's information
    /// </summary>
    /// <returns>Current tenant details including business name and subscription info</returns>
    /// <response code="200">Returns the tenant information</response>
    /// <response code="401">If tenant ID is not found in context</response>
    /// <response code="404">If the tenant is not found</response>
    [Authorize(Roles = "Admin,Personel,Teknisyen,SuperAdmin")] // Allow all authenticated users to view their own tenant
    [HttpGet("current")]
    [ProducesResponseType(typeof(Models.Tenant), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetCurrentTenant()
    {
        var tenantId = GetTenantId();
        
        if (string.IsNullOrEmpty(tenantId))
        {
            return Unauthorized(new { message = "Tenant ID not found in context" });
        }

        // SuperAdmin doesn't have a real tenant, return a mock tenant
        if (tenantId == "superadmin")
        {
            return Ok(new Models.Tenant
            {
                Id = "superadmin",
                FirmaAdı = "Super Admin",
                AbonelikTipi = "Unlimited",
                AktifMi = true,
                BaşlangıçTarihi = DateTime.UtcNow,
                BitisTarihi = null
            });
        }

        var tenant = await _tenantService.GetTenantAsync(tenantId);
        
        if (tenant == null)
        {
            return NotFound(new { message = "Tenant not found" });
        }

        return Ok(tenant);
    }

    /// <summary>
    /// Updates the current tenant's information (Admin only)
    /// </summary>
    /// <param name="updateDto">Tenant update data including business name and billing information</param>
    /// <returns>Updated tenant details</returns>
    /// <response code="200">Returns the updated tenant information</response>
    /// <response code="400">If the update fails</response>
    /// <response code="401">If tenant ID is not found or user is not an Admin</response>
    /// <response code="404">If the tenant is not found</response>
    [HttpPut("current")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(Models.Tenant), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateCurrentTenant([FromBody] TenantUpdateDto updateDto)
    {
        try
        {
            var tenantId = GetTenantId();
            
            if (string.IsNullOrEmpty(tenantId))
            {
                return Unauthorized(new { message = "Tenant ID not found in context" });
            }

            var existingTenant = await _tenantService.GetTenantAsync(tenantId);
            
            if (existingTenant == null)
            {
                return NotFound(new { message = "Tenant not found" });
            }

            // Update only the allowed fields
            if (!string.IsNullOrEmpty(updateDto.FirmaAdı))
            {
                existingTenant.FirmaAdı = updateDto.FirmaAdı;
            }
            
            if (updateDto.FaturaAdresi != null)
            {
                existingTenant.FaturaAdresi = updateDto.FaturaAdresi;
            }
            
            if (updateDto.VergiNo != null)
            {
                existingTenant.VergiNo = updateDto.VergiNo;
            }

            var updated = await _tenantService.UpdateTenantAsync(tenantId, existingTenant);
            
            if (!updated)
            {
                return BadRequest(new { message = "Failed to update tenant" });
            }

            return Ok(existingTenant);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating tenant for TenantId: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while updating tenant information" });
        }
    }
}
