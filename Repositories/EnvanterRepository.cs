using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class EnvanterRepository : TenantRepository<Envanter>, IEnvanterRepository
{
    public EnvanterRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "envanter")
    {
    }

    public async Task<Envanter?> GetByIMEIAsync(string imei)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Envanter>.Filter.And(
                TenantFilter(),
                Builders<Envanter>.Filter.Eq(x => x.IMEI, imei)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }, $"GetByIMEIAsync(imei: {imei})");
    }

    public async Task<IEnumerable<Envanter>> GetByDurumAsync(string durum)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Envanter>.Filter.And(
                TenantFilter(),
                Builders<Envanter>.Filter.Eq(x => x.Durum, durum)
            );
            return await _collection.Find(filter).ToListAsync();
        }, $"GetByDurumAsync(durum: {durum})");
    }
}
