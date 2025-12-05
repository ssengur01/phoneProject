using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IIkinciElRepository : IRepository<IkinciElIslem>
{
    Task<IEnumerable<IkinciElIslem>> GetByIslemTipiAsync(string islemTipi);
}
