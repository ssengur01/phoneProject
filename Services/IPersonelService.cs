using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IPersonelService
{
    Task<IEnumerable<Personel>> GetAllAsync();
    Task<Personel?> GetByIdAsync(string id);
    Task<IEnumerable<Personel>> GetByDurumAsync(string durum);
    Task<Personel> CreateAsync(PersonelCreateDto dto);
    Task<bool> UpdateAsync(string id, PersonelUpdateDto dto);
    Task<bool> DeleteAsync(string id);
}
