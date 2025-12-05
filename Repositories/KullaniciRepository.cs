using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class KullaniciRepository : TenantRepository<Kullanici>, IKullaniciRepository
{
    public KullaniciRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "kullanicilar")
    {
    }

    public async Task<Kullanici?> FindByEmailAsync(string email)
    {
        var filter = Builders<Kullanici>.Filter.And(
            TenantFilter(),
            Builders<Kullanici>.Filter.Eq(x => x.Email, email)
        );
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<Kullanici?> GetByEmailAsync(string email)
    {
        var filter = Builders<Kullanici>.Filter.Eq(x => x.Email, email);
        return await _collection.Find(filter).FirstOrDefaultAsync();
    }

    public async Task<IEnumerable<Kullanici>> GetAllByTenantAsync(string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = TenantFilter();
            return await _collection.Find(filter)
                .SortBy(k => k.Ad)
                .ToListAsync();
        }, "GetAllByTenantAsync");
    }
}
