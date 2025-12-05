using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class ServisRepository : TenantRepository<ServisKaydi>, IServisRepository
{
    public ServisRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "servisKayitlari")
    {
    }

    public async Task<IEnumerable<ServisKaydi>> GetByDurumAsync(string durum)
    {
        var filter = Builders<ServisKaydi>.Filter.And(
            TenantFilter(),
            Builders<ServisKaydi>.Filter.Eq(x => x.Durum, durum)
        );
        return await _collection.Find(filter).ToListAsync();
    }
}
