using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IServisService
{
    Task<IEnumerable<ServisKaydi>> GetAllAsync();
    Task<ServisKaydi?> GetByIdAsync(string id);
    Task<IEnumerable<ServisKaydi>> GetByDurumAsync(string durum);
    Task<ServisKaydi> CreateAsync(ServisKaydiCreateDto dto);
    Task<ServisKaydi> UpdateAsync(string id, ServisKaydiCreateDto dto);
    Task<bool> DeleteAsync(string id);
    Task<bool> UpdateStatusAsync(string id, string newDurum);
    Task<bool> ApproveServiceAsync(string id);
    Task<IEnumerable<ServisIslem>> GetServiceOperationsAsync(string servisKayitId);
    Task<IEnumerable<ServisIslem>> GetAllServiceOperationsAsync();
    Task<ServisIslem> AddOperationAsync(ServisIslemCreateDto dto);
}
