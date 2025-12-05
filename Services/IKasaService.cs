using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IKasaService
{
    Task<IEnumerable<Kasa>> GetAllAsync();
    Task<Kasa?> GetByIdAsync(string id);
    Task<IEnumerable<Kasa>> GetByDateRangeAsync(DateTime startDate, DateTime endDate);
    Task<IEnumerable<Kasa>> GetByIslemTipiAsync(string islemTipi);
    Task<IEnumerable<Kasa>> GetByKategoriAsync(string kategori);
    Task<KasaOzetDto> GetOzetAsync();
    Task<Kasa> CreateAsync(KasaCreateDto dto);
    Task<bool> UpdateAsync(string id, KasaUpdateDto dto);
    Task<bool> DeleteAsync(string id);
}
