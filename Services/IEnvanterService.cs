using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IEnvanterService
{
    Task<IEnumerable<Envanter>> GetAllAsync();
    Task<Envanter?> GetByIdAsync(string id);
    Task<Envanter?> GetByIMEIAsync(string imei);
    Task<IEnumerable<Envanter>> GetByDurumAsync(string durum);
    Task<IEnumerable<Envanter>> GetByKategoriAsync(string kategori);
    Task<Envanter> CreateAsync(EnvanterCreateDto dto);
    Task<bool> UpdateAsync(string id, EnvanterUpdateDto dto);
    Task<bool> DeleteAsync(string id);
    Task<decimal> CalculateTotalInventoryValueAsync();
}
