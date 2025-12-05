using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Second-hand device transaction controller for managing purchases and sales
/// </summary>
[Authorize(Roles = "Admin,Personel")]
public class IkinciElController : BaseController
{
    private readonly IIkinciElService _ikinciElService;
    private readonly ILogger<IkinciElController> _logger;

    public IkinciElController(IIkinciElService ikinciElService, ILogger<IkinciElController> logger)
    {
        _ikinciElService = ikinciElService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all second-hand transactions for the current tenant
    /// </summary>
    /// <returns>List of all second-hand transactions</returns>
    /// <response code="200">Returns the list of transactions</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<IkinciElIslem>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<IkinciElIslem>>> GetAll()
    {
        try
        {
            var items = await _ikinciElService.GetAllAsync();
            return Ok(items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving second-hand transactions for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving transactions" });
        }
    }

    /// <summary>
    /// Retrieves a specific second-hand transaction by ID
    /// </summary>
    /// <param name="id">The transaction ID</param>
    /// <returns>The transaction details</returns>
    /// <response code="200">Returns the transaction</response>
    /// <response code="404">If the transaction is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(IkinciElIslem), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IkinciElIslem>> GetById(string id)
    {
        try
        {
            var item = await _ikinciElService.GetByIdAsync(id);
            if (item == null)
            {
                return NotFound(new { message = "Transaction not found" });
            }
            return Ok(item);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving transaction {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving the transaction" });
        }
    }

    /// <summary>
    /// Retrieves transactions filtered by type (Alım or Satım)
    /// </summary>
    /// <param name="tip">The transaction type (Alım = Purchase, Satım = Sale)</param>
    /// <returns>List of transactions with the specified type</returns>
    /// <response code="200">Returns the filtered list of transactions</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("tip/{tip}")]
    [ProducesResponseType(typeof(IEnumerable<IkinciElIslem>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<IkinciElIslem>>> GetByTip(string tip)
    {
        try
        {
            var items = await _ikinciElService.GetByIslemTipiAsync(tip);
            return Ok(items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving transactions by type {Tip} for tenant: {TenantId}", tip, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving transactions" });
        }
    }

    /// <summary>
    /// Records a second-hand device purchase from a customer
    /// </summary>
    /// <param name="dto">Purchase details including customer information and price</param>
    /// <returns>The newly created purchase transaction</returns>
    /// <response code="201">Returns the newly created purchase transaction</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPost("alim")]
    [ProducesResponseType(typeof(IkinciElIslem), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IkinciElIslem>> CreatePurchase([FromBody] IkinciElAlimDto dto)
    {
        try
        {
            var item = await _ikinciElService.CreatePurchaseAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create purchase transaction for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating purchase transaction for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while creating the purchase transaction" });
        }
    }

    /// <summary>
    /// Records a second-hand device sale to a customer with warranty
    /// </summary>
    /// <param name="dto">Sale details including customer information, price, and warranty period</param>
    /// <returns>The newly created sale transaction</returns>
    /// <response code="201">Returns the newly created sale transaction</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPost("satis")]
    [ProducesResponseType(typeof(IkinciElIslem), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IkinciElIslem>> CreateSale([FromBody] IkinciElSatisDto dto)
    {
        try
        {
            var item = await _ikinciElService.CreateSaleAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create sale transaction for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating sale transaction for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while creating the sale transaction" });
        }
    }

    /// <summary>
    /// Retrieves warranty information for a sale transaction
    /// </summary>
    /// <param name="id">The sale transaction ID</param>
    /// <returns>Warranty details including remaining days and active status</returns>
    /// <response code="200">Returns the warranty information</response>
    /// <response code="400">If the transaction is not a sale</response>
    /// <response code="404">If the transaction is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("{id}/garanti")]
    [ProducesResponseType(typeof(object), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<object>> GetWarrantyInfo(string id)
    {
        try
        {
            var item = await _ikinciElService.GetByIdAsync(id);
            if (item == null)
            {
                return NotFound(new { message = "Transaction not found" });
            }

            if (item.İşlemTipi != "Satım")
            {
                return BadRequest(new { message = "Warranty information is only available for sales transactions" });
            }

            var remainingDays = await _ikinciElService.GetRemainingWarrantyDaysAsync(id);
            
            return Ok(new
            {
                transactionId = id,
                warrantyPeriodDays = item.GarantiSüresi,
                remainingDays = remainingDays,
                isActive = remainingDays > 0,
                saleDate = item.İşlemTarihi
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving warranty info for transaction {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving warranty information" });
        }
    }

    /// <summary>
    /// Updates a second-hand transaction
    /// </summary>
    /// <param name="id">The transaction ID</param>
    /// <param name="dto">Updated transaction details</param>
    /// <returns>Success status</returns>
    /// <response code="204">Transaction updated successfully</response>
    /// <response code="404">If the transaction is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPut("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Update(string id, [FromBody] IkinciElUpdateDto dto)
    {
        try
        {
            var success = await _ikinciElService.UpdateAsync(id, dto);
            
            if (!success)
            {
                return NotFound(new { message = "Transaction not found" });
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating transaction {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while updating the transaction" });
        }
    }

    /// <summary>
    /// Updates the identity document URL for a transaction
    /// </summary>
    /// <param name="id">The transaction ID</param>
    /// <param name="request">The document URL</param>
    /// <returns>Success status</returns>
    /// <response code="200">Document URL updated successfully</response>
    /// <response code="404">If the transaction is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPatch("{id}/kimlik-belgesi")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> UpdateKimlikBelgesi(string id, [FromBody] KimlikBelgesiUpdateDto request)
    {
        try
        {
            var success = await _ikinciElService.UpdateKimlikBelgesiAsync(id, request.KimlikBelgesiUrl);
            
            if (!success)
            {
                return NotFound(new { message = "Transaction not found" });
            }

            return Ok(new { message = "Identity document updated successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating identity document for transaction {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while updating the identity document" });
        }
    }
}

public class KimlikBelgesiUpdateDto
{
    public string KimlikBelgesiUrl { get; set; } = string.Empty;
}
