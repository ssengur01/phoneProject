using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class KasaRepository : TenantRepository<Kasa>, IKasaRepository
{
    public KasaRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "kasa")
    {
    }

    public async Task<IEnumerable<Kasa>> GetAllAsync(string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = TenantFilter();
            return await _collection.Find(filter)
                .SortByDescending(k => k.Tarih)
                .ToListAsync();
        }, "GetAllAsync");
    }

    public async Task<Kasa?> GetByIdAsync(string id, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Kasa>.Filter.And(
                TenantFilter(),
                Builders<Kasa>.Filter.Eq(x => x.Id, id)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }, $"GetByIdAsync(id: {id})");
    }

    public async Task<IEnumerable<Kasa>> GetByDateRangeAsync(string tenantId, DateTime startDate, DateTime endDate)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Kasa>.Filter.And(
                TenantFilter(),
                Builders<Kasa>.Filter.Gte(x => x.Tarih, startDate),
                Builders<Kasa>.Filter.Lte(x => x.Tarih, endDate)
            );
            return await _collection.Find(filter)
                .SortByDescending(k => k.Tarih)
                .ToListAsync();
        }, $"GetByDateRangeAsync(start: {startDate}, end: {endDate})");
    }

    public async Task<IEnumerable<Kasa>> GetByIslemTipiAsync(string tenantId, string islemTipi)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Kasa>.Filter.And(
                TenantFilter(),
                Builders<Kasa>.Filter.Eq(x => x.IslemTipi, islemTipi)
            );
            return await _collection.Find(filter)
                .SortByDescending(k => k.Tarih)
                .ToListAsync();
        }, $"GetByIslemTipiAsync(islemTipi: {islemTipi})");
    }

    public async Task<IEnumerable<Kasa>> GetByKategoriAsync(string tenantId, string kategori)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Kasa>.Filter.And(
                TenantFilter(),
                Builders<Kasa>.Filter.Eq(x => x.Kategori, kategori)
            );
            return await _collection.Find(filter)
                .SortByDescending(k => k.Tarih)
                .ToListAsync();
        }, $"GetByKategoriAsync(kategori: {kategori})");
    }

    public override async Task<Kasa> CreateAsync(Kasa kasa)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            await _collection.InsertOneAsync(kasa);
            return kasa;
        }, "CreateAsync");
    }

    public async Task<bool> UpdateAsync(string id, string tenantId, Kasa kasa)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            kasa.UpdatedAt = DateTime.UtcNow;
            var filter = Builders<Kasa>.Filter.And(
                TenantFilter(),
                Builders<Kasa>.Filter.Eq(x => x.Id, id)
            );
            var result = await _collection.ReplaceOneAsync(filter, kasa);
            return result.ModifiedCount > 0;
        }, $"UpdateAsync(id: {id})");
    }

    public async Task<bool> DeleteAsync(string id, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Kasa>.Filter.And(
                TenantFilter(),
                Builders<Kasa>.Filter.Eq(x => x.Id, id)
            );
            var result = await _collection.DeleteOneAsync(filter);
            return result.DeletedCount > 0;
        }, $"DeleteAsync(id: {id})");
    }
}
