using MTYS.API.Models;

namespace MTYS.API.Repositories;

public interface ICalintiTelefonRepository
{
    Task<IEnumerable<CalintiTelefon>> GetAllAsync(string tenantId);
    Task<CalintiTelefon?> GetByImeiAsync(string tenantId, string imei);
    Task<CalintiTelefon> CreateAsync(CalintiTelefon kayit);
    Task<bool> DeleteAsync(string id, string tenantId);
}
