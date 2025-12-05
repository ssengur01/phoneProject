using MongoDB.Driver;

namespace MTYS.API.Data;

public interface IMongoDbContext
{
    IMongoDatabase Database { get; }
    IMongoCollection<T> GetCollection<T>(string name);
}
