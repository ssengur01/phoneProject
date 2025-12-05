using Microsoft.AspNetCore.Http;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class SifirIslemService : ISifirIslemService
{
    private readonly ISifirIslemRepository _sifirIslemRepository;
    private readonly ITenantContext _tenantContext;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<SifirIslemService> _logger;

    public SifirIslemService(
        ISifirIslemRepository sifirIslemRepository,
        ITenantContext tenantContext,
        IWebHostEnvironment environment,
        ILogger<SifirIslemService> logger)
    {
        _sifirIslemRepository = sifirIslemRepository;
        _tenantContext = tenantContext;
        _environment = environment;
        _logger = logger;
    }

    public async Task<IEnumerable<SifirIslem>> GetAllAsync()
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _sifirIslemRepository.GetAllAsync(tenantId);
    }

    public async Task<SifirIslem?> GetByIdAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _sifirIslemRepository.GetByIdAsync(id, tenantId);
    }

    public async Task<SifirIslem?> GetByIMEIAsync(string imei)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _sifirIslemRepository.GetByIMEIAsync(imei, tenantId);
    }

    public async Task<IEnumerable<SifirIslem>> GetByDurumAsync(string durum)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _sifirIslemRepository.GetByDurumAsync(tenantId, durum);
    }

    public async Task<IEnumerable<SifirIslem>> GetByTedarikciAsync(string tedarikci)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        return await _sifirIslemRepository.GetByTedarikciAsync(tenantId, tedarikci);
    }

    public async Task<SifirIslem> CreateAsync(SifirIslemCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");

        // Check if IMEI already exists
        var existing = await _sifirIslemRepository.GetByIMEIAsync(dto.IMEI, tenantId);
        if (existing != null)
        {
            throw new InvalidOperationException("Bu IMEI numarası zaten kayıtlı");
        }

        // Save invoice file if provided
        string? invoiceFilePath = null;
        if (dto.FaturaDosyasi != null)
        {
            invoiceFilePath = await SaveInvoiceFileAsync(dto.FaturaDosyasi, tenantId);
        }

        var sifirIslem = new SifirIslem
        {
            TenantId = tenantId,
            UrunTipi = dto.UrunTipi,
            Marka = dto.Marka,
            Model = dto.Model,
            IMEI = dto.IMEI,
            Tedarikci = dto.Tedarikci,
            AlisFiyati = dto.AlisFiyati,
            SatisFiyati = dto.SatisFiyati,
            Adet = dto.Adet,
            FaturaNo = dto.FaturaNo,
            FaturaDosyasi = invoiceFilePath,
            OdemeTipi = dto.OdemeTipi,
            Aciklama = dto.Aciklama,
            AlisTarihi = dto.AlisTarihi ?? DateTime.UtcNow,
            Durum = "Stokta",
            CreatedBy = null,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        return await _sifirIslemRepository.CreateAsync(sifirIslem);
    }

    public async Task<bool> UpdateAsync(string id, SifirIslemUpdateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var existing = await _sifirIslemRepository.GetByIdAsync(id, tenantId);

        if (existing == null)
        {
            return false;
        }

        // Check if IMEI is being changed and if new IMEI already exists
        if (existing.IMEI != dto.IMEI)
        {
            var imeiExists = await _sifirIslemRepository.GetByIMEIAsync(dto.IMEI, tenantId);
            if (imeiExists != null && imeiExists.Id != id)
            {
                throw new InvalidOperationException("Bu IMEI numarası zaten kayıtlı");
            }
        }

        // Handle invoice file update
        string? invoiceFilePath = existing.FaturaDosyasi;
        if (dto.FaturaDosyasi != null)
        {
            // Delete old file if exists
            if (!string.IsNullOrEmpty(existing.FaturaDosyasi))
            {
                await DeleteInvoiceFileAsync(existing.FaturaDosyasi);
            }
            // Save new file
            invoiceFilePath = await SaveInvoiceFileAsync(dto.FaturaDosyasi, tenantId);
        }

        existing.UrunTipi = dto.UrunTipi;
        existing.Marka = dto.Marka;
        existing.Model = dto.Model;
        existing.IMEI = dto.IMEI;
        existing.Tedarikci = dto.Tedarikci;
        existing.AlisFiyati = dto.AlisFiyati;
        existing.SatisFiyati = dto.SatisFiyati;
        existing.Adet = dto.Adet;
        existing.FaturaNo = dto.FaturaNo;
        existing.FaturaDosyasi = invoiceFilePath;
        existing.OdemeTipi = dto.OdemeTipi;
        existing.Aciklama = dto.Aciklama;
        existing.Durum = dto.Durum;
        if (dto.AlisTarihi.HasValue)
        {
            existing.AlisTarihi = dto.AlisTarihi.Value;
        }

        return await _sifirIslemRepository.UpdateAsync(id, tenantId, existing);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var tenantId = _tenantContext.GetTenantId() ?? throw new InvalidOperationException("Tenant ID bulunamadı");
        var existing = await _sifirIslemRepository.GetByIdAsync(id, tenantId);

        if (existing == null)
        {
            return false;
        }

        // Delete invoice file if exists
        if (!string.IsNullOrEmpty(existing.FaturaDosyasi))
        {
            await DeleteInvoiceFileAsync(existing.FaturaDosyasi);
        }

        return await _sifirIslemRepository.DeleteAsync(id, tenantId);
    }

    public async Task<string?> SaveInvoiceFileAsync(IFormFile file, string tenantId)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return null;
            }

            // Validate file type
            var allowedExtensions = new[] { ".pdf", ".jpg", ".jpeg", ".png" };
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(extension))
            {
                throw new InvalidOperationException("Sadece PDF, JPG, JPEG ve PNG dosyaları yüklenebilir");
            }

            // Validate file size (max 5MB)
            if (file.Length > 5 * 1024 * 1024)
            {
                throw new InvalidOperationException("Dosya boyutu en fazla 5MB olabilir");
            }

            // Create directory structure
            var uploadsPath = Path.Combine(_environment.ContentRootPath, "uploads", "invoices", tenantId);
            Directory.CreateDirectory(uploadsPath);

            // Generate unique filename
            var fileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(uploadsPath, fileName);

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return relative path
            return $"invoices/{tenantId}/{fileName}";
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving invoice file");
            throw;
        }
    }

    public async Task<bool> DeleteInvoiceFileAsync(string filePath)
    {
        try
        {
            if (string.IsNullOrEmpty(filePath))
            {
                return false;
            }

            var fullPath = Path.Combine(_environment.ContentRootPath, "uploads", filePath);
            if (File.Exists(fullPath))
            {
                File.Delete(fullPath);
                return true;
            }

            return false;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting invoice file: {FilePath}", filePath);
            return false;
        }
    }
}
