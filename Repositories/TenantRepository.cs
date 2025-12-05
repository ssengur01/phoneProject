using System.Linq.Expressions;
using Microsoft.Extensions.Logging;
using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models.Interfaces;
using MTYS.API.Services;

namespace MTYS.API.Repositories;

public abstract class TenantRepository<T> : IRepository<T> where T : ITenantEntity
{
    protected readonly IMongoCollection<T> _collection;
    protected readonly ITenantContext _tenantContext;
    protected readonly ILogger _logger;
    private readonly string _collectionName;
    private const int SlowQueryThresholdMs = 1000; // Log queries taking more than 1 second

    protected TenantRepository(IMongoDbContext context, ITenantContext tenantContext, string collectionName)
    {
        _collection = context.GetCollection<T>(collectionName);
        _tenantContext = tenantContext;
        _collectionName = collectionName;
        
        // Get logger from service provider - will be injected via derived classes
        var loggerFactory = LoggerFactory.Create(builder => builder.AddConsole());
        _logger = loggerFactory.CreateLogger(GetType());
    }
    
    protected async Task<TResult> ExecuteWithLoggingAsync<TResult>(
        Func<Task<TResult>> operation, 
        string operationName)
    {
        var stopwatch = System.Diagnostics.Stopwatch.StartNew();
        var tenantId = _tenantContext.GetTenantId();
        
        try
        {
            var result = await operation();
            stopwatch.Stop();
            
            if (stopwatch.ElapsedMilliseconds > SlowQueryThresholdMs)
            {
                _logger.LogWarning(
                    "Slow query detected: {Operation} on {Collection} took {ElapsedMs}ms for TenantId: {TenantId}",
                    operationName, _collectionName, stopwatch.ElapsedMilliseconds, tenantId);
            }
            else
            {
                _logger.LogDebug(
                    "Query executed: {Operation} on {Collection} took {ElapsedMs}ms for TenantId: {TenantId}",
                    operationName, _collectionName, stopwatch.ElapsedMilliseconds, tenantId);
            }
            
            return result;
        }
        catch (Exception ex)
        {
            stopwatch.Stop();
            _logger.LogError(ex,
                "Query failed: {Operation} on {Collection} after {ElapsedMs}ms for TenantId: {TenantId}",
                operationName, _collectionName, stopwatch.ElapsedMilliseconds, tenantId);
            throw;
        }
    }

    protected FilterDefinition<T> TenantFilter()
    {
        var tenantId = _tenantContext.GetTenantId();
        if (string.IsNullOrEmpty(tenantId))
        {
            throw new UnauthorizedAccessException("TenantId not found in context");
        }
        return Builders<T>.Filter.Eq(x => x.TenantId, tenantId);
    }

    protected FilterDefinition<T> TenantFilter(Expression<Func<T, bool>> predicate)
    {
        var tenantFilter = TenantFilter();
        var predicateFilter = Builders<T>.Filter.Where(predicate);
        return Builders<T>.Filter.And(tenantFilter, predicateFilter);
    }

    public virtual async Task<T?> GetByIdAsync(string id)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<T>.Filter.And(
                TenantFilter(),
                Builders<T>.Filter.Eq(x => x.Id, id)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }, $"GetByIdAsync(id: {id})");
    }

    public virtual async Task<IEnumerable<T>> GetAllAsync()
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            return await _collection.Find(TenantFilter()).ToListAsync();
        }, "GetAllAsync");
    }

    public virtual async Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            return await _collection.Find(TenantFilter(predicate)).ToListAsync();
        }, $"FindAsync(predicate: {predicate})");
    }

    public virtual async Task<T> CreateAsync(T entity)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var tenantId = _tenantContext.GetTenantId();
            if (string.IsNullOrEmpty(tenantId))
            {
                throw new UnauthorizedAccessException("TenantId not found in context");
            }
            
            entity.TenantId = tenantId;
            await _collection.InsertOneAsync(entity);
            return entity;
        }, "CreateAsync");
    }

    public virtual async Task<bool> UpdateAsync(string id, T entity)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<T>.Filter.And(
                TenantFilter(),
                Builders<T>.Filter.Eq(x => x.Id, id)
            );
            
            entity.TenantId = _tenantContext.GetTenantId()!;
            var result = await _collection.ReplaceOneAsync(filter, entity);
            return result.ModifiedCount > 0;
        }, $"UpdateAsync(id: {id})");
    }

    public virtual async Task<bool> DeleteAsync(string id)
    {
        return await ExecuteWithLoggingAsync(async () =>
        {
            var filter = Builders<T>.Filter.And(
                TenantFilter(),
                Builders<T>.Filter.Eq(x => x.Id, id)
            );
            
            var result = await _collection.DeleteOneAsync(filter);
            return result.DeletedCount > 0;
        }, $"DeleteAsync(id: {id})");
    }
}
