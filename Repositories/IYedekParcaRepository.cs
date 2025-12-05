using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface IYedekParcaRepository : IRepository<YedekParca>
{
    Task<IEnumerable<YedekParca>> GetStokta();
    Task<IEnumerable<YedekParca>> GetByKategoriAsync(string kategori);
    Task<IEnumerable<YedekParca>> GetByMarkaAsync(string marka);
    Task<bool> UpdateStokAsync(string id, int miktar);
}
