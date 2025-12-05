using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IYedekParcaService
{
    Task<IEnumerable<YedekParca>> GetAllAsync();
    Task<YedekParca?> GetByIdAsync(string id);
    Task<IEnumerable<YedekParca>> GetStokta();
    Task<YedekParca> CreateAsync(YedekParcaCreateDto dto);
    Task<bool> UpdateAsync(string id, YedekParcaCreateDto dto);
    Task<bool> DeleteAsync(string id);
    Task<bool> UpdateStokAsync(string id, int miktar);
}
