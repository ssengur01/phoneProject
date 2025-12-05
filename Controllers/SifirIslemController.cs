using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Zero (new) device purchase management controller
/// </summary>
[Authorize(Roles = "Admin,Personel")]
public class SifirIslemController : BaseController
{
    private readonly ISifirIslemService _sifirIslemService;
    private readonly ILogger<SifirIslemController> _logger;

    public SifirIslemController(ISifirIslemService sifirIslemService, ILogger<SifirIslemController> logger)
    {
        _sifirIslemService = sifirIslemService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all zero device transactions
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<SifirIslem>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<SifirIslem>>> GetAll()
    {
        try
        {
            var transactions = await _sifirIslemService.GetAllAsync();
            return Ok(transactions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving sifir islem transactions for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Sıfır işlemler yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves a specific transaction by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(SifirIslem), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SifirIslem>> GetById(string id)
    {
        try
        {
            var transaction = await _sifirIslemService.GetByIdAsync(id);
            if (transaction == null)
            {
                return NotFound(new { message = "İşlem bulunamadı" });
            }
            return Ok(transaction);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving sifir islem {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "İşlem yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves transaction by IMEI
    /// </summary>
    [HttpGet("imei/{imei}")]
    [ProducesResponseType(typeof(SifirIslem), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SifirIslem>> GetByIMEI(string imei)
    {
        try
        {
            var transaction = await _sifirIslemService.GetByIMEIAsync(imei);
            if (transaction == null)
            {
                return NotFound(new { message = "İşlem bulunamadı" });
            }
            return Ok(transaction);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving sifir islem by IMEI {IMEI} for tenant: {TenantId}", imei, GetTenantId());
            return StatusCode(500, new { message = "İşlem yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Creates a new zero device transaction with optional invoice upload
    /// </summary>
    [HttpPost]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(SifirIslem), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<SifirIslem>> Create([FromForm] SifirIslemCreateDto dto)
    {
        try
        {
            var transaction = await _sifirIslemService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = transaction.Id }, transaction);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create sifir islem for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating sifir islem for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "İşlem oluşturulurken hata oluştu" });
        }
    }

    /// <summary>
    /// Updates an existing transaction
    /// </summary>
    [HttpPut("{id}")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Update(string id, [FromForm] SifirIslemUpdateDto dto)
    {
        try
        {
            var success = await _sifirIslemService.UpdateAsync(id, dto);
            if (!success)
            {
                return NotFound(new { message = "İşlem bulunamadı" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update sifir islem {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating sifir islem {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "İşlem güncellenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Deletes a transaction
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Delete(string id)
    {
        try
        {
            var success = await _sifirIslemService.DeleteAsync(id);
            if (!success)
            {
                return NotFound(new { message = "İşlem bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting sifir islem {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "İşlem silinirken hata oluştu" });
        }
    }
}
