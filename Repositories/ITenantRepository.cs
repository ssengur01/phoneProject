using MongoDB.Driver;
using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface ITenantRepository
{
    Task<Tenant?> GetByIdAsync(string id);
    Task<IEnumerable<Tenant>> GetAllAsync();
    Task<Tenant> CreateAsync(Tenant tenant);
    Task<bool> UpdateAsync(string id, Tenant tenant);
    Task<bool> DeleteAsync(string id);
    IMongoCollection<Kullanici> GetKullaniciCollection();
}
