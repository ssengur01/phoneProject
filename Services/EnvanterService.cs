using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Repositories;

namespace MTYS.API.Services;

public class EnvanterService : IEnvanterService
{
    private readonly IEnvanterRepository _envanterRepository;
    private readonly ITenantContext _tenantContext;

    public EnvanterService(IEnvanterRepository envanterRepository, ITenantContext tenantContext)
    {
        _envanterRepository = envanterRepository;
        _tenantContext = tenantContext;
    }

    public async Task<IEnumerable<Envanter>> GetAllAsync()
    {
        return await _envanterRepository.GetAllAsync();
    }

    public async Task<Envanter?> GetByIdAsync(string id)
    {
        return await _envanterRepository.GetByIdAsync(id);
    }

    public async Task<Envanter?> GetByIMEIAsync(string imei)
    {
        return await _envanterRepository.GetByIMEIAsync(imei);
    }

    public async Task<IEnumerable<Envanter>> GetByDurumAsync(string durum)
    {
        return await _envanterRepository.GetByDurumAsync(durum);
    }

    public async Task<IEnumerable<Envanter>> GetByKategoriAsync(string kategori)
    {
        var allItems = await _envanterRepository.GetAllAsync();
        return allItems.Where(e => e.Kategori == kategori);
    }

    public async Task<Envanter> CreateAsync(EnvanterCreateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        if (string.IsNullOrEmpty(tenantId))
        {
            throw new UnauthorizedAccessException("Tenant ID not found");
        }

        var envanter = new Envanter
        {
            TenantId = tenantId,
            Marka = dto.Marka,
            Model = dto.Model,
            IMEI = dto.IMEI,
            Durum = dto.Durum,
            Kategori = dto.Kategori,
            UrunTipi = dto.UrunTipi,
            AlışFiyatı = dto.AlışFiyatı,
            SatışFiyatı = dto.SatışFiyatı,
            StokAdedi = dto.StokAdedi,
            OlusturmaTarihi = DateTime.UtcNow
        };

        return await _envanterRepository.CreateAsync(envanter);
    }

    public async Task<bool> UpdateAsync(string id, EnvanterUpdateDto dto)
    {
        var tenantId = _tenantContext.GetTenantId();
        Console.WriteLine($"[DEBUG] UpdateAsync - ID: {id}, TenantId: {tenantId}");
        
        var existingEnvanter = await _envanterRepository.GetByIdAsync(id);
        if (existingEnvanter == null)
        {
            Console.WriteLine($"[DEBUG] UpdateAsync - Envanter not found for ID: {id}");
            return false;
        }

        Console.WriteLine($"[DEBUG] UpdateAsync - Found envanter: {existingEnvanter.Id}, TenantId: {existingEnvanter.TenantId}");

        if (dto.Marka != null) existingEnvanter.Marka = dto.Marka;
        if (dto.Model != null) existingEnvanter.Model = dto.Model;
        if (dto.IMEI != null) existingEnvanter.IMEI = dto.IMEI;
        if (dto.Durum != null) existingEnvanter.Durum = dto.Durum;
        if (dto.Kategori != null) existingEnvanter.Kategori = dto.Kategori;
        if (dto.UrunTipi != null) existingEnvanter.UrunTipi = dto.UrunTipi;
        if (dto.AlışFiyatı.HasValue) existingEnvanter.AlışFiyatı = dto.AlışFiyatı.Value;
        if (dto.SatışFiyatı.HasValue) existingEnvanter.SatışFiyatı = dto.SatışFiyatı.Value;
        if (dto.StokAdedi.HasValue) existingEnvanter.StokAdedi = dto.StokAdedi.Value;

        return await _envanterRepository.UpdateAsync(id, existingEnvanter);
    }

    public async Task<bool> DeleteAsync(string id)
    {
        return await _envanterRepository.DeleteAsync(id);
    }

    public async Task<decimal> CalculateTotalInventoryValueAsync()
    {
        var allItems = await _envanterRepository.GetAllAsync();
        return allItems.Sum(e => e.AlışFiyatı * e.StokAdedi);
    }
}
