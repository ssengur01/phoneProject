using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IKullaniciRepository : IRepository<Kullanici>
{
    Task<Kullanici?> FindByEmailAsync(string email);
    Task<Kullanici?> GetByEmailAsync(string email);
    Task<IEnumerable<Kullanici>> GetAllByTenantAsync(string tenantId);
}
