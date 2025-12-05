using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Cash register management controller for tracking income and expenses
/// </summary>
[Authorize(Roles = "Admin")]
public class KasaController : BaseController
{
    private readonly IKasaService _kasaService;
    private readonly ILogger<KasaController> _logger;

    public KasaController(IKasaService kasaService, ILogger<KasaController> logger)
    {
        _kasaService = kasaService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all cash register transactions for the current tenant
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<Kasa>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Kasa>>> GetAll()
    {
        try
        {
            var transactions = await _kasaService.GetAllAsync();
            return Ok(transactions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving kasa transactions for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Kasa işlemleri yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves cash register summary with totals
    /// </summary>
    [HttpGet("ozet")]
    [ProducesResponseType(typeof(KasaOzetDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<KasaOzetDto>> GetOzet()
    {
        try
        {
            var ozet = await _kasaService.GetOzetAsync();
            return Ok(ozet);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving kasa summary for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Kasa özeti yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves transactions by date range
    /// </summary>
    [HttpGet("tarih-araligi")]
    [ProducesResponseType(typeof(IEnumerable<Kasa>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Kasa>>> GetByDateRange([FromQuery] DateTime baslangic, [FromQuery] DateTime bitis)
    {
        try
        {
            var transactions = await _kasaService.GetByDateRangeAsync(baslangic, bitis);
            return Ok(transactions);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving kasa transactions by date range for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "İşlemler yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves a specific transaction by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(Kasa), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Kasa>> GetById(string id)
    {
        try
        {
            var transaction = await _kasaService.GetByIdAsync(id);
            if (transaction == null)
            {
                return NotFound(new { message = "İşlem bulunamadı" });
            }
            return Ok(transaction);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving kasa transaction {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "İşlem yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Creates a new cash register transaction
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(Kasa), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<Kasa>> Create([FromBody] KasaCreateDto dto)
    {
        try
        {
            var transaction = await _kasaService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = transaction.Id }, transaction);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating kasa transaction for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "İşlem oluşturulurken hata oluştu" });
        }
    }

    /// <summary>
    /// Updates an existing transaction
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Update(string id, [FromBody] KasaUpdateDto dto)
    {
        try
        {
            var success = await _kasaService.UpdateAsync(id, dto);
            if (!success)
            {
                return NotFound(new { message = "İşlem bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating kasa transaction {Id} for tenant: {TenantId}", id, GetTenantId());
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
            var success = await _kasaService.DeleteAsync(id);
            if (!success)
            {
                return NotFound(new { message = "İşlem bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting kasa transaction {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "İşlem silinirken hata oluştu" });
        }
    }
}
