using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class IkinciElRepository : TenantRepository<IkinciElIslem>, IIkinciElRepository
{
    public IkinciElRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "ikinciElIslemler")
    {
    }

    public async Task<IEnumerable<IkinciElIslem>> GetByIslemTipiAsync(string islemTipi)
    {
        var filter = Builders<IkinciElIslem>.Filter.And(
            TenantFilter(),
            Builders<IkinciElIslem>.Filter.Eq(x => x.İşlemTipi, islemTipi)
        );
        return await _collection.Find(filter).ToListAsync();
    }
}
