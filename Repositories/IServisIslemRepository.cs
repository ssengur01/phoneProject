using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IServisIslemRepository : IRepository<ServisIslem>
{
    Task<IEnumerable<ServisIslem>> GetByServisKayitIdAsync(string servisKayitId);
}
