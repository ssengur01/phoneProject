using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class ServisIslemRepository : TenantRepository<ServisIslem>, IServisIslemRepository
{
    public ServisIslemRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "servisIslemleri")
    {
    }

    public async Task<IEnumerable<ServisIslem>> GetByServisKayitIdAsync(string servisKayitId)
    {
        var filter = Builders<ServisIslem>.Filter.And(
            TenantFilter(),
            Builders<ServisIslem>.Filter.Eq(x => x.ServisKayıtID, servisKayitId)
        );
        return await _collection.Find(filter).ToListAsync();
    }
}
