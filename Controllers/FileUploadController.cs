using Microsoft.AspNetCore.Mvc;

namespace MTYS.API.Controllers;

[Route("api/upload")]
public class FileUploadController : BaseController
{
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<FileUploadController> _logger;

    public FileUploadController(
        IWebHostEnvironment environment,
        ILogger<FileUploadController> logger)
    {
        _environment = environment;
        _logger = logger;
    }

    [HttpPost("kimlik")]
    public async Task<IActionResult> UploadKimlikBelgesi(IFormFile file)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "Dosya seçilmedi" });
            }

            // Validate file type
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".pdf" };
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            
            if (!allowedExtensions.Contains(extension))
            {
                return BadRequest(new { message = "Sadece JPG, PNG ve PDF dosyaları yüklenebilir" });
            }

            // Validate file size (max 5MB)
            if (file.Length > 5 * 1024 * 1024)
            {
                return BadRequest(new { message = "Dosya boyutu 5MB'dan küçük olmalıdır" });
            }

            var tenantId = GetTenantId();
            if (string.IsNullOrEmpty(tenantId))
            {
                return Unauthorized(new { message = "Tenant ID bulunamadı" });
            }

            // Create uploads directory if it doesn't exist
            var uploadsPath = Path.Combine(_environment.ContentRootPath, "uploads", "kimlik", tenantId);
            Directory.CreateDirectory(uploadsPath);

            // Generate unique filename
            var fileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(uploadsPath, fileName);

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return relative URL
            var fileUrl = $"/uploads/kimlik/{tenantId}/{fileName}";

            _logger.LogInformation("Kimlik belgesi yüklendi: {FileName} for tenant: {TenantId}", fileName, tenantId);

            return Ok(new { url = fileUrl, fileName = fileName });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Kimlik belgesi yüklenirken hata oluştu");
            return StatusCode(500, new { message = "Dosya yüklenirken bir hata oluştu" });
        }
    }

    [HttpGet("kimlik/{tenantId}/{fileName}")]
    public IActionResult GetKimlikBelgesi(string tenantId, string fileName)
    {
        try
        {
            var filePath = Path.Combine(_environment.ContentRootPath, "uploads", "kimlik", tenantId, fileName);

            if (!System.IO.File.Exists(filePath))
            {
                return NotFound(new { message = "Dosya bulunamadı" });
            }

            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            var contentType = extension switch
            {
                ".pdf" => "application/pdf",
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                _ => "application/octet-stream"
            };

            var fileBytes = System.IO.File.ReadAllBytes(filePath);
            return File(fileBytes, contentType);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Kimlik belgesi okunurken hata oluştu");
            return StatusCode(500, new { message = "Dosya okunurken bir hata oluştu" });
        }
    }
}
