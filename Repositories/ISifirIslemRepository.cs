using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface ISifirIslemRepository
{
    Task<IEnumerable<SifirIslem>> GetAllAsync(string tenantId);
    Task<SifirIslem?> GetByIdAsync(string id, string tenantId);
    Task<SifirIslem?> GetByIMEIAsync(string imei, string tenantId);
    Task<IEnumerable<SifirIslem>> GetByDurumAsync(string tenantId, string durum);
    Task<IEnumerable<SifirIslem>> GetByTedarikciAsync(string tenantId, string tedarikci);
    Task<SifirIslem> CreateAsync(SifirIslem sifirIslem);
    Task<bool> UpdateAsync(string id, string tenantId, SifirIslem sifirIslem);
    Task<bool> DeleteAsync(string id, string tenantId);
}
