using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IEnvanterRepository : IRepository<Envanter>
{
    Task<Envanter?> GetByIMEIAsync(string imei);
    Task<IEnumerable<Envanter>> GetByDurumAsync(string durum);
}
