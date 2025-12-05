using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IKullaniciManagementService
{
    Task<IEnumerable<Kullanici>> GetAllAsync();
    Task<Kullanici?> GetByIdAsync(string id);
    Task<Kullanici> CreateAsync(KullaniciCreateDto dto);
    Task<bool> UpdateAsync(string id, KullaniciUpdateDto dto);
    Task<bool> DeleteAsync(string id);
}
