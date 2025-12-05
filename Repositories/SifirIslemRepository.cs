using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class SifirIslemRepository : TenantRepository<SifirIslem>, ISifirIslemRepository
{
    public SifirIslemRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "sifirislem")
    {
    }

    public async Task<IEnumerable<SifirIslem>> GetAllAsync(string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = TenantFilter();
            return await _collection.Find(filter)
                .SortByDescending(s => s.AlisTarihi)
                .ToListAsync();
        }, "GetAllAsync");
    }

    public async Task<SifirIslem?> GetByIdAsync(string id, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<SifirIslem>.Filter.And(
                TenantFilter(),
                Builders<SifirIslem>.Filter.Eq(x => x.Id, id)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }, $"GetByIdAsync(id: {id})");
    }

    public async Task<SifirIslem?> GetByIMEIAsync(string imei, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<SifirIslem>.Filter.And(
                TenantFilter(),
                Builders<SifirIslem>.Filter.Eq(x => x.IMEI, imei)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }, $"GetByIMEIAsync(imei: {imei})");
    }

    public async Task<IEnumerable<SifirIslem>> GetByDurumAsync(string tenantId, string durum)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<SifirIslem>.Filter.And(
                TenantFilter(),
                Builders<SifirIslem>.Filter.Eq(x => x.Durum, durum)
            );
            return await _collection.Find(filter)
                .SortByDescending(s => s.AlisTarihi)
                .ToListAsync();
        }, $"GetByDurumAsync(durum: {durum})");
    }

    public async Task<IEnumerable<SifirIslem>> GetByTedarikciAsync(string tenantId, string tedarikci)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<SifirIslem>.Filter.And(
                TenantFilter(),
                Builders<SifirIslem>.Filter.Eq(x => x.Tedarikci, tedarikci)
            );
            return await _collection.Find(filter)
                .SortByDescending(s => s.AlisTarihi)
                .ToListAsync();
        }, $"GetByTedarikciAsync(tedarikci: {tedarikci})");
    }

    public override async Task<SifirIslem> CreateAsync(SifirIslem sifirIslem)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            await _collection.InsertOneAsync(sifirIslem);
            return sifirIslem;
        }, "CreateAsync");
    }

    public async Task<bool> UpdateAsync(string id, string tenantId, SifirIslem sifirIslem)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            sifirIslem.UpdatedAt = DateTime.UtcNow;
            var filter = Builders<SifirIslem>.Filter.And(
                TenantFilter(),
                Builders<SifirIslem>.Filter.Eq(x => x.Id, id)
            );
            var result = await _collection.ReplaceOneAsync(filter, sifirIslem);
            return result.ModifiedCount > 0;
        }, $"UpdateAsync(id: {id})");
    }

    public async Task<bool> DeleteAsync(string id, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<SifirIslem>.Filter.And(
                TenantFilter(),
                Builders<SifirIslem>.Filter.Eq(x => x.Id, id)
            );
            var result = await _collection.DeleteOneAsync(filter);
            return result.DeletedCount > 0;
        }, $"DeleteAsync(id: {id})");
    }
}
