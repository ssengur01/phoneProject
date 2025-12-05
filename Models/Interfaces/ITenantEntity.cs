namespace MTYS.API.Models.Interfaces;

public interface ITenantEntity : IEntity
{
    string TenantId { get; set; }
}
