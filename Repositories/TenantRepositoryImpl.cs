using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;

namespace MTYS.API.Repositories;

public class TenantRepositoryImpl : ITenantRepository
{
    private readonly IMongoCollection<Tenant> _collection;
    private readonly IMongoDbContext _context;

    public TenantRepositoryImpl(IMongoDbContext context)
    {
        _context = context;
        _collection = context.GetCollection<Tenant>("tenants");
    }

    public IMongoCollection<Kullanici> GetKullaniciCollection()
    {
        return _context.GetCollection<Kullanici>("kullanicilar");
    }

    public async Task<Tenant?> GetByIdAsync(string id)
    {
        return await _collection.Find(x => x.Id == id).FirstOrDefaultAsync();
    }

    public async Task<IEnumerable<Tenant>> GetAllAsync()
    {
        return await _collection.Find(_ => true).ToListAsync();
    }

    public async Task<Tenant> CreateAsync(Tenant tenant)
    {
        await _collection.InsertOneAsync(tenant);
        return tenant;
    }

    public async Task<bool> UpdateAsync(string id, Tenant tenant)
    {
        var result = await _collection.ReplaceOneAsync(x => x.Id == id, tenant);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var result = await _collection.DeleteOneAsync(x => x.Id == id);
        return result.DeletedCount > 0;
    }
}
