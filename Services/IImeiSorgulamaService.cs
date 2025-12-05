using MTYS.API.Models.DTOs;

namespace MTYS.API.Services;

public interface IImeiSorgulamaService
{
    Task<ImeiSorgulamaResultDto> SearchImeiAsync(string imei);
    Task<ImeiListResultDto> GetAllImeisAsync(int page, int pageSize);
}
