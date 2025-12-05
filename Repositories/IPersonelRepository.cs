using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IPersonelRepository
{
    Task<IEnumerable<Personel>> GetAllAsync(string tenantId);
    Task<Personel?> GetByIdAsync(string id, string tenantId);
    Task<Personel?> GetByEmailAsync(string email, string tenantId);
    Task<IEnumerable<Personel>> GetByDurumAsync(string tenantId, string durum);
    Task<Personel> CreateAsync(Personel personel);
    Task<bool> UpdateAsync(string id, string tenantId, Personel personel);
    Task<bool> DeleteAsync(string id, string tenantId);
}
