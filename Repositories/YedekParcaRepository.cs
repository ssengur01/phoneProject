using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class YedekParcaRepository : TenantRepository<YedekParca>, IYedekParcaRepository
{
    public YedekParcaRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "yedekparcalar")
    {
    }

    public async Task<IEnumerable<YedekParca>> GetStokta()
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<YedekParca>.Filter.And(
                TenantFilter(),
                Builders<YedekParca>.Filter.Gt(x => x.StokAdedi, 0)
            );
            return await _collection.Find(filter).ToListAsync();
        }, "GetStokta");
    }

    public async Task<IEnumerable<YedekParca>> GetByKategoriAsync(string kategori)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<YedekParca>.Filter.And(
                TenantFilter(),
                Builders<YedekParca>.Filter.Eq(x => x.Kategori, kategori)
            );
            return await _collection.Find(filter).ToListAsync();
        }, $"GetByKategoriAsync(kategori: {kategori})");
    }

    public async Task<IEnumerable<YedekParca>> GetByMarkaAsync(string marka)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<YedekParca>.Filter.And(
                TenantFilter(),
                Builders<YedekParca>.Filter.Eq(x => x.UyumluMarka, marka)
            );
            return await _collection.Find(filter).ToListAsync();
        }, $"GetByMarkaAsync(marka: {marka})");
    }

    public async Task<bool> UpdateStokAsync(string id, int miktar)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<YedekParca>.Filter.And(
                TenantFilter(),
                Builders<YedekParca>.Filter.Eq(x => x.Id, id)
            );
            
            var update = Builders<YedekParca>.Update
                .Inc(x => x.StokAdedi, miktar)
                .Set(x => x.GuncellemeTarihi, DateTime.UtcNow);
            
            var result = await _collection.UpdateOneAsync(filter, update);
            return result.ModifiedCount > 0;
        }, $"UpdateStokAsync(id: {id}, miktar: {miktar})");
    }
}
