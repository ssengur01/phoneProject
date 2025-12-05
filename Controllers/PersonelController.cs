using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Personnel management controller for tenant-specific staff
/// </summary>
[Authorize(Roles = "Admin")]
public class PersonelController : BaseController
{
    private readonly IPersonelService _personelService;
    private readonly ILogger<PersonelController> _logger;

    public PersonelController(IPersonelService personelService, ILogger<PersonelController> logger)
    {
        _personelService = personelService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all personnel for the current tenant
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<Personel>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Personel>>> GetAll()
    {
        try
        {
            var personnel = await _personelService.GetAllAsync();
            return Ok(personnel);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving personnel for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Personel listesi yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves a specific personnel by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(Personel), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Personel>> GetById(string id)
    {
        try
        {
            var personel = await _personelService.GetByIdAsync(id);
            if (personel == null)
            {
                return NotFound(new { message = "Personel bulunamadı" });
            }
            return Ok(personel);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving personel {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Personel yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Creates a new personnel record
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(Personel), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<Personel>> Create([FromBody] PersonelCreateDto dto)
    {
        try
        {
            var personel = await _personelService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = personel.Id }, personel);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create personel for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating personel for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Personel oluşturulurken hata oluştu" });
        }
    }

    /// <summary>
    /// Updates an existing personnel record
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Update(string id, [FromBody] PersonelUpdateDto dto)
    {
        try
        {
            var success = await _personelService.UpdateAsync(id, dto);
            if (!success)
            {
                return NotFound(new { message = "Personel bulunamadı" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update personel {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating personel {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Personel güncellenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Deletes a personnel record
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Delete(string id)
    {
        try
        {
            var success = await _personelService.DeleteAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Personel bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting personel {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Personel silinirken hata oluştu" });
        }
    }
}
