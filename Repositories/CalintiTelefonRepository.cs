using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public class CalintiTelefonRepository : TenantRepository<CalintiTelefon>, ICalintiTelefonRepository
{
    private readonly ILogger<CalintiTelefonRepository> _repoLogger;

    public CalintiTelefonRepository(
        IMongoDbContext context, 
        ITenantContext tenantContext,
        ILogger<CalintiTelefonRepository> logger)
        : base(context, tenantContext, "CalintiTelefonlar")
    {
        _repoLogger = logger;
    }

    // Override base GetAllAsync to search ALL tenants
    public override async Task<IEnumerable<CalintiTelefon>> GetAllAsync()
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            _repoLogger.LogInformation("GetAllAsync: Searching ALL tenants for CalintiTelefon");
            // Çalıntı telefon sorgulaması TÜM tenant'larda arama yapmalı
            var filter = Builders<CalintiTelefon>.Filter.Empty;
            var results = await _collection.Find(filter)
                .SortByDescending(k => k.BildirimTarihi)
                .ToListAsync();
            _repoLogger.LogInformation("GetAllAsync: Found {Count} records across all tenants", results.Count);
            return results;
        }, "GetAllAsync");
    }

    // Interface implementation - calls the override above
    public async Task<IEnumerable<CalintiTelefon>> GetAllAsync(string tenantId)
    {
        // Ignore tenantId parameter - search ALL tenants
        return await GetAllAsync();
    }

    public async Task<CalintiTelefon?> GetByImeiAsync(string tenantId, string imei)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            _repoLogger.LogInformation("GetByImeiAsync: Searching ALL tenants for IMEI: {IMEI}", imei);
            // Çalıntı telefon sorgulaması TÜM tenant'larda arama yapmalı
            var filter = Builders<CalintiTelefon>.Filter.Eq(x => x.IMEI, imei);
            var result = await _collection.Find(filter).FirstOrDefaultAsync();
            
            if (result != null)
            {
                _repoLogger.LogInformation("GetByImeiAsync: Found IMEI {IMEI} in tenant {TenantId}", imei, result.TenantId);
            }
            else
            {
                _repoLogger.LogInformation("GetByImeiAsync: IMEI {IMEI} not found in any tenant", imei);
            }
            
            return result;
        }, $"GetByImeiAsync(imei: {imei})");
    }

    public async Task<CalintiTelefon> CreateAsync(CalintiTelefon kayit)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            await _collection.InsertOneAsync(kayit);
            return kayit;
        }, "CreateAsync");
    }

    public async Task<bool> DeleteAsync(string id, string tenantId)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            _repoLogger.LogInformation("DeleteAsync: Attempting to delete record {Id} for tenant {TenantId}", id, tenantId);
            
            // Sadece kendi tenant'ının kayıtlarını silebilir (güvenlik)
            var filter = Builders<CalintiTelefon>.Filter.And(
                Builders<CalintiTelefon>.Filter.Eq(x => x.Id, id),
                Builders<CalintiTelefon>.Filter.Eq(x => x.TenantId, tenantId)
            );
            var result = await _collection.DeleteOneAsync(filter);
            
            if (result.DeletedCount > 0)
            {
                _repoLogger.LogInformation("DeleteAsync: Successfully deleted record {Id}", id);
            }
            else
            {
                _repoLogger.LogWarning("DeleteAsync: Failed to delete record {Id} - either not found or belongs to different tenant", id);
            }
            
            return result.DeletedCount > 0;
        }, $"DeleteAsync(id: {id})");
    }
}
