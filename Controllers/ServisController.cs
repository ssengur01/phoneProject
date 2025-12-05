using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Service tracking controller for managing device repair workflows
/// </summary>
[Authorize(Roles = "Admin,Teknisyen")]
public class ServisController : BaseController
{
    private readonly IServisService _servisService;
    private readonly INotificationService _notificationService;
    private readonly ILogger<ServisController> _logger;

    public ServisController(
        IServisService servisService,
        INotificationService notificationService,
        ILogger<ServisController> logger)
    {
        _servisService = servisService;
        _notificationService = notificationService;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves all service records for the current tenant
    /// </summary>
    /// <returns>List of all service records</returns>
    /// <response code="200">Returns the list of service records</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ServisKaydi>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<ServisKaydi>>> GetAll()
    {
        try
        {
            var items = await _servisService.GetAllAsync();
            return Ok(items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving service records for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving service records" });
        }
    }

    /// <summary>
    /// Retrieves a specific service record by ID
    /// </summary>
    /// <param name="id">The service record ID</param>
    /// <returns>The service record details</returns>
    /// <response code="200">Returns the service record</response>
    /// <response code="404">If the service record is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ServisKaydi), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<ServisKaydi>> GetById(string id)
    {
        try
        {
            var item = await _servisService.GetByIdAsync(id);
            if (item == null)
            {
                return NotFound(new { message = "Service record not found" });
            }
            return Ok(item);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving service record {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving the service record" });
        }
    }

    /// <summary>
    /// Retrieves service records filtered by status
    /// </summary>
    /// <param name="durum">The service status (Giriş, Tespit, Onay, Tamam, İade)</param>
    /// <returns>List of service records with the specified status</returns>
    /// <response code="200">Returns the filtered list of service records</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("durum/{durum}")]
    [ProducesResponseType(typeof(IEnumerable<ServisKaydi>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<ServisKaydi>>> GetByDurum(string durum)
    {
        try
        {
            var items = await _servisService.GetByDurumAsync(durum);
            return Ok(items);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving service records by status {Durum} for tenant: {TenantId}", durum, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving service records" });
        }
    }

    /// <summary>
    /// Creates a new service record
    /// </summary>
    /// <param name="dto">The service record details including customer info and device IMEI</param>
    /// <returns>The newly created service record</returns>
    /// <response code="201">Returns the newly created service record</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPost]
    [Authorize(Roles = "Admin,Personel")]
    [ProducesResponseType(typeof(ServisKaydi), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<ServisKaydi>> Create([FromBody] ServisKaydiCreateDto dto)
    {
        try
        {
            var item = await _servisService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to create service record for tenant: {TenantId}", GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating service record for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while creating the service record" });
        }
    }

    /// <summary>
    /// Updates a service record
    /// </summary>
    /// <param name="id">The service record ID</param>
    /// <param name="dto">The updated service record details</param>
    /// <returns>The updated service record</returns>
    /// <response code="200">Returns the updated service record</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="404">If the service record is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,Personel")]
    [ProducesResponseType(typeof(ServisKaydi), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<ServisKaydi>> Update(string id, [FromBody] ServisKaydiCreateDto dto)
    {
        try
        {
            var existingRecord = await _servisService.GetByIdAsync(id);
            if (existingRecord == null)
            {
                return NotFound(new { message = "Service record not found" });
            }

            var updatedRecord = await _servisService.UpdateAsync(id, dto);
            return Ok(updatedRecord);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update service record {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating service record {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while updating the service record" });
        }
    }

    /// <summary>
    /// Deletes a service record
    /// </summary>
    /// <param name="id">The service record ID</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the deletion was successful</response>
    /// <response code="404">If the service record is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> Delete(string id)
    {
        try
        {
            var success = await _servisService.DeleteAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Service record not found" });
            }
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting service record {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while deleting the service record" });
        }
    }

    /// <summary>
    /// Updates the status of a service record
    /// </summary>
    /// <param name="id">The service record ID</param>
    /// <param name="request">The new status and notification preference</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the update was successful</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="404">If the service record is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPut("{id}/durum")]
    [Authorize(Roles = "Admin,Teknisyen")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> UpdateStatus(string id, [FromBody] UpdateStatusRequest request)
    {
        try
        {
            // Get the service record to retrieve customer info
            var serviceRecord = await _servisService.GetByIdAsync(id);
            if (serviceRecord == null)
            {
                return NotFound(new { message = "Service record not found" });
            }

            var success = await _servisService.UpdateStatusAsync(id, request.NewDurum);
            if (!success)
            {
                return NotFound(new { message = "Service record not found" });
            }

            // Send notification if enabled
            if (request.SendNotification)
            {
                try
                {
                    await _notificationService.SendStatusNotificationAsync(
                        id,
                        request.NewDurum,
                        serviceRecord.MüşteriBilgisi);
                }
                catch (Exception notifEx)
                {
                    _logger.LogWarning(notifEx, "Failed to send notification for service {Id}", id);
                    // Don't fail the request if notification fails
                }
            }

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to update service status for {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating service status for {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while updating the service status" });
        }
    }

    /// <summary>
    /// Approves a service record for completion
    /// </summary>
    /// <param name="id">The service record ID</param>
    /// <returns>No content on success</returns>
    /// <response code="204">If the approval was successful</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="404">If the service record is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPut("{id}/onayla")]
    [Authorize(Roles = "Admin,Teknisyen")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult> Approve(string id)
    {
        try
        {
            var success = await _servisService.ApproveServiceAsync(id);
            if (!success)
            {
                return NotFound(new { message = "Service record not found" });
            }
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to approve service {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error approving service {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while approving the service" });
        }
    }

    /// <summary>
    /// Retrieves all operations for a specific service record
    /// </summary>
    /// <param name="id">The service record ID</param>
    /// <returns>List of service operations</returns>
    /// <response code="200">Returns the list of operations</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("{id}/islemler")]
    [ProducesResponseType(typeof(IEnumerable<ServisIslem>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IEnumerable<ServisIslem>>> GetOperations(string id)
    {
        try
        {
            var operations = await _servisService.GetServiceOperationsAsync(id);
            return Ok(operations);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving operations for service {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while retrieving service operations" });
        }
    }

    /// <summary>
    /// Adds a new operation to a service record
    /// </summary>
    /// <param name="id">The service record ID</param>
    /// <param name="dto">The operation details including description, type, and parts used</param>
    /// <returns>The newly created service operation</returns>
    /// <response code="201">Returns the newly created operation</response>
    /// <response code="400">If the request is invalid</response>
    /// <response code="404">If the service record is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpPost("{id}/islemler")]
    [Authorize(Roles = "Admin,Teknisyen")]
    [ProducesResponseType(typeof(ServisIslem), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<ServisIslem>> AddOperation(string id, [FromBody] ServisIslemCreateDto dto)
    {
        try
        {
            // Verify the service record exists
            var serviceRecord = await _servisService.GetByIdAsync(id);
            if (serviceRecord == null)
            {
                return NotFound(new { message = "Service record not found" });
            }

            // Ensure the DTO has the correct ServisKayitID
            if (string.IsNullOrEmpty(dto.ServisKayıtID))
            {
                dto.ServisKayıtID = id;
            }
            else if (dto.ServisKayıtID != id)
            {
                return BadRequest(new { message = "Service record ID mismatch" });
            }

            var operation = await _servisService.AddOperationAsync(dto);
            return CreatedAtAction(nameof(GetOperations), new { id = id }, operation);
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(ex, "Failed to add operation to service {Id} for tenant: {TenantId}", id, GetTenantId());
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error adding operation to service {Id} for tenant: {TenantId}", id, GetTenantId());
            return StatusCode(500, new { message = "An error occurred while adding the service operation" });
        }
    }
}

// Request DTO for status update
public class UpdateStatusRequest
{
    [System.Text.Json.Serialization.JsonPropertyName("newDurum")]
    public string NewDurum { get; set; } = string.Empty;
    
    [System.Text.Json.Serialization.JsonPropertyName("sendNotification")]
    public bool SendNotification { get; set; } = true;
}
