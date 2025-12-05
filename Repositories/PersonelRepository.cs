using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class PersonelRepository : TenantRepository<Personel>, IPersonelRepository
{
    public PersonelRepository(IMongoDbContext context, ITenantContext tenantContext)
        : base(context, tenantContext, "personel")
    {
    }

    public async Task<IEnumerable<Personel>> GetAllAsync(string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = TenantFilter();
            return await _collection.Find(filter)
                .SortBy(p => p.Ad)
                .ToListAsync();
        }, "GetAllAsync");
    }

    public async Task<Personel?> GetByIdAsync(string id, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Personel>.Filter.And(
                TenantFilter(),
                Builders<Personel>.Filter.Eq(x => x.Id, id)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }, $"GetByIdAsync(id: {id})");
    }

    public async Task<Personel?> GetByEmailAsync(string email, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Personel>.Filter.And(
                TenantFilter(),
                Builders<Personel>.Filter.Eq(x => x.Email, email)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }, $"GetByEmailAsync(email: {email})");
    }

    public async Task<IEnumerable<Personel>> GetByDurumAsync(string tenantId, string durum)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Personel>.Filter.And(
                TenantFilter(),
                Builders<Personel>.Filter.Eq(x => x.Durum, durum)
            );
            return await _collection.Find(filter)
                .SortBy(p => p.Ad)
                .ToListAsync();
        }, $"GetByDurumAsync(durum: {durum})");
    }

    public override async Task<Personel> CreateAsync(Personel personel)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            await _collection.InsertOneAsync(personel);
            return personel;
        }, "CreateAsync");
    }

    public async Task<bool> UpdateAsync(string id, string tenantId, Personel personel)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            personel.UpdatedAt = DateTime.UtcNow;
            var filter = Builders<Personel>.Filter.And(
                TenantFilter(),
                Builders<Personel>.Filter.Eq(x => x.Id, id)
            );
            var result = await _collection.ReplaceOneAsync(filter, personel);
            return result.ModifiedCount > 0;
        }, $"UpdateAsync(id: {id})");
    }

    public async Task<bool> DeleteAsync(string id, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<Personel>.Filter.And(
                TenantFilter(),
                Builders<Personel>.Filter.Eq(x => x.Id, id)
            );
            var result = await _collection.DeleteOneAsync(filter);
            return result.DeletedCount > 0;
        }, $"DeleteAsync(id: {id})");
    }
}
