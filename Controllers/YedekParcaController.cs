using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Spare parts inventory management controller
/// </summary>
[Authorize(Roles = "Admin,Personel,Teknisyen")]
public class YedekParcaController : BaseController
{
    private readonly IYedekParcaService _yedekParcaService;
    private readonly ILogger<YedekParcaController> _logger;

    public YedekParcaController(IYedekParcaService yedekParcaService, ILogger<YedekParcaController> logger)
    {
        _yedekParcaService = yedekParcaService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all spare parts for the current tenant
    /// </summary>
    /// <returns>List of all spare parts</returns>
    /// <response code="200">Returns the list of spare parts</response>
    /// <response code="401">If user is not authenticated</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<YedekParca>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<YedekParca>>> GetAll()
    {
        try
        {
            var parcalar = await _yedekParcaService.GetAllAsync();
            return Ok(parcalar);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving spare parts for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Yedek parçalar yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves a specific spare part by ID
    /// </summary>
    /// <param name="id">The spare part ID</param>
    /// <returns>The spare part details</returns>
    /// <response code="200">Returns the spare part</response>
    /// <response code="404">If the spare part is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(YedekParca), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<YedekParca>> GetById(string id)
    {
        try
        {
            var parca = await _yedekParcaService.GetByIdAsync(id);
            if (parca == null)
            {
                return NotFound(new { message = "Yedek parça bulunamadı" });
            }
            return Ok(parca);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving spare part {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Yedek parça yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Retrieves spare parts that are in stock (stock > 0)
    /// </summary>
    /// <returns>List of spare parts with available stock</returns>
    /// <response code="200">Returns the list of spare parts in stock</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("stokta")]
    [ProducesResponseType(typeof(IEnumerable<YedekParca>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<YedekParca>>> GetStokta()
    {
        try
        {
            var parcalar = await _yedekParcaService.GetStokta();
            return Ok(parcalar);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving spare parts in stock for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Stokta olan yedek parçalar yüklenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Creates a new spare part
    /// </summary>
    /// <param name="dto">The spare part details</param>
    /// <returns>The newly created spare part</returns>
    /// <response code="201">Returns the newly created spare part</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPost]
    [ProducesResponseType(typeof(YedekParca), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<YedekParca>> Create([FromBody] YedekParcaCreateDto dto)
    {
        try
        {
            var parca = await _yedekParcaService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = parca.Id }, parca);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create spare part for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating spare part for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "Yedek parça oluşturulurken hata oluştu" });
        }
    }

    /// <summary>
    /// Updates an existing spare part
    /// </summary>
    /// <param name="id">The spare part ID</param>
    /// <param name="dto">The updated spare part details</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the update was successful</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="404">If the spare part is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> Update(string id, [FromBody] YedekParcaCreateDto dto)
    {
        try
        {
            var success = await _yedekParcaService.UpdateAsync(id, dto);
            if (!success)
            {
                return NotFound(new { message = "Yedek parça bulunamadı" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update spare part {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating spare part {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Yedek parça güncellenirken hata oluştu" });
        }
    }

    /// <summary>
    /// Deletes a spare part
    /// </summary>
    /// <param name="id">The spare part ID</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the deletion was successful</response>
    /// <response code="404">If the spare part is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> Delete(string id)
    {
        try
        {
            var success = await _yedekParcaService.DeleteAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Yedek parça bulunamadı" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting spare part {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Yedek parça silinirken hata oluştu" });
        }
    }

    /// <summary>
    /// Updates the stock quantity of a spare part
    /// </summary>
    /// <param name="id">The spare part ID</param>
    /// <param name="request">The stock update request containing the quantity change</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the stock update was successful</response>
    /// <response code="400">If the request is invalid or would result in negative stock</response>
    /// <response code="404">If the spare part is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPut("{id}/stok")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> UpdateStok(string id, [FromBody] StokUpdateRequest request)
    {
        try
        {
            var success = await _yedekParcaService.UpdateStokAsync(id, request.Miktar);
            if (!success)
            {
                return NotFound(new { message = "Yedek parça bulunamadı" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update stock for spare part {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating stock for spare part {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "Stok güncellenirken hata oluştu" });
        }
    }
}

/// <summary>
/// Request model for stock updates
/// </summary>
public class StokUpdateRequest
{
    /// <summary>
    /// The quantity to add (positive) or subtract (negative) from current stock
    /// </summary>
    public int Miktar { get; set; }
}
