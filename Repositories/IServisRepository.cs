using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IServisRepository : IRepository<ServisKaydi>
{
    Task<IEnumerable<ServisKaydi>> GetByDurumAsync(string durum);
}
