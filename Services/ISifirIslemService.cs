using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface ISifirIslemService
{
    Task<IEnumerable<SifirIslem>> GetAllAsync();
    Task<SifirIslem?> GetByIdAsync(string id);
    Task<SifirIslem?> GetByIMEIAsync(string imei);
    Task<IEnumerable<SifirIslem>> GetByDurumAsync(string durum);
    Task<IEnumerable<SifirIslem>> GetByTedarikciAsync(string tedarikci);
    Task<SifirIslem> CreateAsync(SifirIslemCreateDto dto);
    Task<bool> UpdateAsync(string id, SifirIslemUpdateDto dto);
    Task<bool> DeleteAsync(string id);
    Task<string?> SaveInvoiceFileAsync(IFormFile file, string tenantId);
    Task<bool> DeleteInvoiceFileAsync(string filePath);
}
