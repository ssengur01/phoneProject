using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// IMEI sorgulama controller - Sadece Premium ve Enterprise abonelikler için
/// </summary>
[ApiController]
[Route("api/imei-sorgulama")]
[Authorize(Roles = "SuperAdmin,Admin,Personel")]
public class ImeiSorgulamaController : BaseController
{
    private readonly IImeiSorgulamaService _imeiSorgulamaService;
    private readonly ITenantService _tenantService;
    private readonly ILogger<ImeiSorgulamaController> _logger;

    public ImeiSorgulamaController(
        IImeiSorgulamaService imeiSorgulamaService,
        ITenantService tenantService,
        ILogger<ImeiSorgulamaController> logger)
    {
        _imeiSorgulamaService = imeiSorgulamaService;
        _tenantService = tenantService;
        _logger = logger;
    }

    /// <summary>
    /// IMEI numarasını tüm modüllerde arar
    /// </summary>
    /// <param name="imei">Aranacak IMEI numarası</param>
    /// <returns>IMEI'nin bulunduğu tüm kayıtlar</returns>
    /// <response code="200">IMEI kayıtları bulundu</response>
    /// <response code="403">Abonelik tipi bu özelliği desteklemiyor</response>
    /// <response code="404">IMEI bulunamadı</response>
    [HttpGet("search/{imei}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SearchImei(string imei)
    {
        try
        {
            _logger.LogInformation("IMEI Search started for: {IMEI}", imei);
            
            // SuperAdmin için abonelik kontrolü yapma
            var userRole = GetUserRole();
            _logger.LogInformation("User Role: {Role}", userRole);
            
            if (userRole != "SuperAdmin")
            {
                var tenantId = GetTenantId();
                _logger.LogInformation("TenantId: {TenantId}", tenantId);
                
                // Abonelik kontrolü - Sadece "Temel" abonelikte engelle
                var tenant = await _tenantService.GetByIdAsync(tenantId);
                if (tenant == null)
                {
                    _logger.LogWarning("Tenant not found: {TenantId}", tenantId);
                    return NotFound(new { message = "Tenant bulunamadı" });
                }
                
                _logger.LogInformation("Tenant found. AbonelikTipi: {AbonelikTipi}", tenant.AbonelikTipi);

                // Eğer abonelik tipi "Temel" ise engelle, diğer durumlarda izin ver (boş, Premium, Enterprise vb.)
                if (!string.IsNullOrEmpty(tenant.AbonelikTipi) && 
                    tenant.AbonelikTipi.Equals("Temel", StringComparison.OrdinalIgnoreCase))
                {
                    return StatusCode(403, new { 
                        message = "Bu özellik sadece Premium ve Enterprise aboneliklerde kullanılabilir",
                        abonelikTipi = tenant.AbonelikTipi
                    });
                }
            }
            else
            {
                _logger.LogInformation("SuperAdmin access - skipping subscription check");
            }

            _logger.LogInformation("Calling SearchImeiAsync...");
            var results = await _imeiSorgulamaService.SearchImeiAsync(imei);
            _logger.LogInformation("SearchImeiAsync completed. Total results: {Total}", results?.ToplamKayit ?? 0);

            if (results == null || results.ToplamKayit == 0)
            {
                _logger.LogInformation("No results found for IMEI: {IMEI}", imei);
                return NotFound(new { message = "IMEI numarası bulunamadı", imei });
            }

            _logger.LogInformation("Returning {Count} results", results.ToplamKayit);
            return Ok(results);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "IMEI sorgulama hatası: {IMEI}", imei);
            return StatusCode(500, new { message = "IMEI sorgulanırken hata oluştu" });
        }
    }

    /// <summary>
    /// Tüm IMEI kayıtlarını listeler (sayfalama ile)
    /// </summary>
    /// <param name="page">Sayfa numarası</param>
    /// <param name="pageSize">Sayfa başına kayıt sayısı</param>
    /// <returns>Tüm IMEI kayıtları</returns>
    [HttpGet("list")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> ListAllImeis([FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        try
        {
            // SuperAdmin için abonelik kontrolü yapma
            var userRole = GetUserRole();
            
            if (userRole != "SuperAdmin")
            {
                var tenantId = GetTenantId();
                
                // Abonelik kontrolü - Sadece "Temel" abonelikte engelle
                var tenant = await _tenantService.GetByIdAsync(tenantId);
                if (tenant == null)
                {
                    return NotFound(new { message = "Tenant bulunamadı" });
                }

                // Eğer abonelik tipi "Temel" ise engelle, diğer durumlarda izin ver (boş, Premium, Enterprise vb.)
                if (!string.IsNullOrEmpty(tenant.AbonelikTipi) && 
                    tenant.AbonelikTipi.Equals("Temel", StringComparison.OrdinalIgnoreCase))
                {
                    return StatusCode(403, new { 
                        message = "Bu özellik sadece Premium ve Enterprise aboneliklerde kullanılabilir",
                        abonelikTipi = tenant.AbonelikTipi
                    });
                }
            }

            var results = await _imeiSorgulamaService.GetAllImeisAsync(page, pageSize);

            return Ok(results);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "IMEI listesi alınırken hata oluştu");
            return StatusCode(500, new { message = "IMEI listesi alınırken hata oluştu" });
        }
    }
}
