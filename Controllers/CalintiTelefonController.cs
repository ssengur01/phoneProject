using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using MTYS.API.Repositories;

namespace MTYS.API.Controllers;

[ApiController]
[Route("api/calinti-telefon")]
[Authorize(Roles = "Admin,Personel")]
public class CalintiTelefonController : BaseController
{
    private readonly ICalintiTelefonRepository _repository;
    private readonly ILogger<CalintiTelefonController> _logger;

    public CalintiTelefonController(
        ICalintiTelefonRepository repository,
        ILogger<CalintiTelefonController> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var tenantId = GetTenantId();
            var kayitlar = await _repository.GetAllAsync(tenantId);
            return Ok(kayitlar);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Çalıntı telefon kayıtları alınırken hata");
            return StatusCode(500, new { message = "Kayıtlar alınırken hata oluştu" });
        }
    }

    [HttpGet("sorgula/{imei}")]
    public async Task<IActionResult> Sorgula(string imei)
    {
        try
        {
            _logger.LogInformation("Çalıntı telefon sorgulaması başladı: {IMEI}", imei);
            
            // TÜM tenant'larda ara (tenantId parametresi artık kullanılmıyor)
            var kayit = await _repository.GetByImeiAsync("", imei);

            if (kayit == null)
            {
                _logger.LogInformation("IMEI bulunamadı: {IMEI}", imei);
                // 200 OK döndür ama kayıt null - Frontend bunu "temiz" olarak gösterecek
                return Ok(new { bulunamadi = true, message = "Bu IMEI çalıntı kayıtlarında bulunamadı" });
            }

            _logger.LogInformation("Çalıntı kayıt bulundu: {IMEI}", imei);
            return Ok(kayit);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "IMEI sorgulama hatası: {IMEI}", imei);
            return StatusCode(500, new { message = "Sorgulama sırasında hata oluştu" });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CalintiTelefon kayit)
    {
        try
        {
            var tenantId = GetTenantId();
            kayit.TenantId = tenantId;
            kayit.BildirimTarihi = DateTime.UtcNow;

            // TÜM tenant'larda kontrol et (IMEI global olarak unique olmalı)
            var existing = await _repository.GetByImeiAsync("", kayit.IMEI);
            if (existing != null)
            {
                return BadRequest(new { message = "Bu IMEI zaten çalıntı olarak kayıtlı (Kayıt sahibi: " + existing.FirmaAdı + ")" });
            }

            var created = await _repository.CreateAsync(kayit);
            return CreatedAtAction(nameof(Sorgula), new { imei = created.IMEI }, created);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Çalıntı telefon kaydı oluşturulurken hata");
            return StatusCode(500, new { message = "Kayıt oluşturulurken hata oluştu" });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        try
        {
            var tenantId = GetTenantId();
            var success = await _repository.DeleteAsync(id, tenantId);

            if (!success)
            {
                return NotFound(new { message = "Kayıt bulunamadı" });
            }

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Çalıntı telefon kaydı silinirken hata: {Id}", id);
            return StatusCode(500, new { message = "Kayıt silinirken hata oluştu" });
        }
    }
}
