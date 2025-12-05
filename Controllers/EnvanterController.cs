using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Inventory management controller for tracking new and second-hand devices
/// </summary>
[Authorize(Roles = "Admin,Personel")]
public class EnvanterController : BaseController
{
    private readonly IEnvanterService _envanterService;
    private readonly ILogger<EnvanterController> _logger;

    public EnvanterController(IEnvanterService envanterService, ILogger<EnvanterController> logger)
    {
        _envanterService = envanterService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all inventory items for the current tenant
    /// </summary>
    /// <returns>List of all inventory items</returns>
    /// <response code="200">Returns the list of inventory items</response>
    /// <response code="401">If user is not authenticated</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<Envanter>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<Envanter>>> GetAll()
    {
        try
        {
            var items = await _envanterService.GetAllAsync();
            return Ok(items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving inventory items for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving inventory items" });
        }
    }

    /// <summary>
    /// Retrieves a specific inventory item by ID
    /// </summary>
    /// <param name="id">The inventory item ID</param>
    /// <returns>The inventory item details</returns>
    /// <response code="200">Returns the inventory item</response>
    /// <response code="404">If the item is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(Envanter), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<Envanter>> GetById(string id)
    {
        try
        {
            var item = await _envanterService.GetByIdAsync(id);
            if (item == null)
            {
                return NotFound(new { message = "Inventory item not found" });
            }
            return Ok(item);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving inventory item {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving the inventory item" });
        }
    }

    /// <summary>
    /// Retrieves an inventory item by IMEI number
    /// </summary>
    /// <param name="imei">The device IMEI number</param>
    /// <returns>The inventory item with the specified IMEI</returns>
    /// <response code="200">Returns the inventory item</response>
    /// <response code="404">If no item with the specified IMEI is found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("imei/{imei}")]
    [ProducesResponseType(typeof(Envanter), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<Envanter>> GetByIMEI(string imei)
    {
        try
        {
            var item = await _envanterService.GetByIMEIAsync(imei);
            if (item == null)
            {
                return NotFound(new { message = "Inventory item with specified IMEI not found" });
            }
            return Ok(item);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving inventory item by IMEI {IMEI} for tenant: {TenantId}", imei, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving the inventory item" });
        }
    }

    /// <summary>
    /// Retrieves inventory items filtered by condition (Sıfır or 2. El)
    /// </summary>
    /// <param name="durum">The device condition (Sıfır = New, 2. El = Second-hand)</param>
    /// <returns>List of inventory items with the specified condition</returns>
    /// <response code="200">Returns the filtered list of inventory items</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("durum/{durum}")]
    [ProducesResponseType(typeof(IEnumerable<Envanter>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<Envanter>>> GetByDurum(string durum)
    {
        try
        {
            var items = await _envanterService.GetByDurumAsync(durum);
            return Ok(items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving inventory items by durum {Durum} for tenant: {TenantId}", durum, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving inventory items" });
        }
    }

    /// <summary>
    /// Creates a new inventory item
    /// </summary>
    /// <param name="dto">The inventory item details</param>
    /// <returns>The newly created inventory item</returns>
    /// <response code="201">Returns the newly created item</response>
    /// <response code="400">If the request is invalid or IMEI already exists</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPost]
    [ProducesResponseType(typeof(Envanter), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<Envanter>> Create([FromBody] EnvanterCreateDto dto)
    {
        try
        {
            var item = await _envanterService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create inventory item for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating inventory item for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while creating the inventory item" });
        }
    }

    /// <summary>
    /// Updates an existing inventory item
    /// </summary>
    /// <param name="id">The inventory item ID</param>
    /// <param name="dto">The updated inventory item details</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the update was successful</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="404">If the item is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> Update(string id, [FromBody] EnvanterUpdateDto dto)
    {
        try
        {
            var success = await _envanterService.UpdateAsync(id, dto);
            if (!success)
            {
                return NotFound(new { message = "Inventory item not found" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update inventory item {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating inventory item {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while updating the inventory item" });
        }
    }

    /// <summary>
    /// Deletes an inventory item
    /// </summary>
    /// <param name="id">The inventory item ID</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the deletion was successful</response>
    /// <response code="404">If the item is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> Delete(string id)
    {
        try
        {
            var success = await _envanterService.DeleteAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Inventory item not found" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting inventory item {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while deleting the inventory item" });
        }
    }
}
