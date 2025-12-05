using MTYS.API.Models;
using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IIkinciElService
{
    Task<IEnumerable<IkinciElIslem>> GetAllAsync();
    Task<IkinciElIslem?> GetByIdAsync(string id);
    Task<IEnumerable<IkinciElIslem>> GetByIslemTipiAsync(string islemTipi);
    Task<IkinciElIslem> CreatePurchaseAsync(IkinciElAlimDto dto);
    Task<IkinciElIslem> CreateSaleAsync(IkinciElSatisDto dto);
    Task<bool> UpdateAsync(string id, IkinciElUpdateDto dto);
    Task<int> GetRemainingWarrantyDaysAsync(string islemId);
    Task<bool> UpdateKimlikBelgesiAsync(string islemId, string kimlikBelgesiUrl);
}
