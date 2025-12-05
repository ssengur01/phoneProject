using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IKasaRepository
{
    Task<IEnumerable<Kasa>> GetAllAsync(string tenantId);
    Task<Kasa?> GetByIdAsync(string id, string tenantId);
    Task<IEnumerable<Kasa>> GetByDateRangeAsync(string tenantId, DateTime startDate, DateTime endDate);
    Task<IEnumerable<Kasa>> GetByIslemTipiAsync(string tenantId, string islemTipi);
    Task<IEnumerable<Kasa>> GetByKategoriAsync(string tenantId, string kategori);
    Task<Kasa> CreateAsync(Kasa kasa);
    Task<bool> UpdateAsync(string id, string tenantId, Kasa kasa);
    Task<bool> DeleteAsync(string id, string tenantId);
}
