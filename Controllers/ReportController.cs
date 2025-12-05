using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using MTYS.API.Services;
using System.Globalization;

namespace MTYS.API.Controllers;

/// <summary>
/// Reporting controller for business analytics and metrics
/// </summary>
public class ReportController : BaseController
{
    private readonly IMongoDbContext _context;
    private readonly ITenantContext _tenantContext;
    private readonly ILogger<ReportController> _logger;

    public ReportController(
        IMongoDbContext context,
        ITenantContext tenantContext,
        ILogger<ReportController> logger)
    {
        _context = context;
        _tenantContext = tenantContext;
        _logger = logger;
    }

    /// <summary>
    /// Generates a revenue report for purchases and sales within a date range
    /// </summary>
    /// <param name="start">Start date (defaults to 12 months ago)</param>
    /// <param name="end">End date (defaults to today)</param>
    /// <returns>Revenue report with monthly breakdown</returns>
    /// <response code="200">Returns the revenue report</response>
    /// <response code="401">If tenant ID is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("revenue")]
    [ProducesResponseType(typeof(RevenueReportDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<RevenueReportDto>> GetRevenueReport(
        [FromQuery] DateTime? start = null,
        [FromQuery] DateTime? end = null)
    {
        try
        {
            var tenantId = _tenantContext.GetTenantId();
            if (string.IsNullOrEmpty(tenantId))
            {
                return Unauthorized(new { message = "TenantId not found" });
            }

            // Default to last 12 months if no dates provided
            var startDate = start ?? DateTime.UtcNow.AddMonths(-12);
            var endDate = end ?? DateTime.UtcNow;

            var ikinciElCollection = _context.GetCollection<IkinciElIslem>("ikinciElIslemler");

            // Build filter for tenant and date range
            var filter = Builders<IkinciElIslem>.Filter.And(
                Builders<IkinciElIslem>.Filter.Eq(x => x.TenantId, tenantId),
                Builders<IkinciElIslem>.Filter.Gte(x => x.İşlemTarihi, startDate),
                Builders<IkinciElIslem>.Filter.Lte(x => x.İşlemTarihi, endDate)
            );

            var transactions = await ikinciElCollection.Find(filter).ToListAsync();

            // Calculate totals
            var purchases = transactions.Where(t => t.İşlemTipi == "Alım").ToList();
            var sales = transactions.Where(t => t.İşlemTipi == "Satım").ToList();

            var totalPurchaseRevenue = purchases.Sum(p => p.Fiyat);
            var totalSaleRevenue = sales.Sum(s => s.Fiyat);

            // Group by month for breakdown
            var monthlyData = transactions
                .GroupBy(t => new { t.İşlemTarihi.Year, t.İşlemTarihi.Month })
                .Select(g => new MonthlyRevenueDto
                {
                    Year = g.Key.Year,
                    Month = g.Key.Month,
                    MonthName = CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(g.Key.Month),
                    PurchaseRevenue = g.Where(t => t.İşlemTipi == "Alım").Sum(t => t.Fiyat),
                    SaleRevenue = g.Where(t => t.İşlemTipi == "Satım").Sum(t => t.Fiyat),
                    NetRevenue = g.Where(t => t.İşlemTipi == "Satım").Sum(t => t.Fiyat) -
                                g.Where(t => t.İşlemTipi == "Alım").Sum(t => t.Fiyat)
                })
                .OrderBy(m => m.Year)
                .ThenBy(m => m.Month)
                .ToList();

            var report = new RevenueReportDto
            {
                StartDate = startDate,
                EndDate = endDate,
                TotalPurchaseRevenue = totalPurchaseRevenue,
                TotalSaleRevenue = totalSaleRevenue,
                NetRevenue = totalSaleRevenue - totalPurchaseRevenue,
                TotalPurchases = purchases.Count,
                TotalSales = sales.Count,
                MonthlyBreakdown = monthlyData
            };

            return Ok(report);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating revenue report for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while generating the revenue report" });
        }
    }

    /// <summary>
    /// Generates an inventory value report showing total stock value
    /// </summary>
    /// <returns>Inventory value report with breakdown by condition</returns>
    /// <response code="200">Returns the inventory value report</response>
    /// <response code="401">If tenant ID is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("inventory-value")]
    [ProducesResponseType(typeof(InventoryValueReportDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<InventoryValueReportDto>> GetInventoryValueReport()
    {
        try
        {
            var tenantId = _tenantContext.GetTenantId();
            if (string.IsNullOrEmpty(tenantId))
            {
                return Unauthorized(new { message = "TenantId not found" });
            }

            var envanterCollection = _context.GetCollection<Envanter>("envanter");

            var filter = Builders<Envanter>.Filter.Eq(x => x.TenantId, tenantId);
            var inventory = await envanterCollection.Find(filter).ToListAsync();

            var sıfırItems = inventory.Where(i => i.Durum == "Sıfır").ToList();
            var ikinciElItems = inventory.Where(i => i.Durum == "2. El").ToList();

            var report = new InventoryValueReportDto
            {
                TotalInventoryValue = inventory.Sum(i => i.AlışFiyatı * i.StokAdedi),
                SıfırValue = sıfırItems.Sum(i => i.AlışFiyatı * i.StokAdedi),
                İkinciElValue = ikinciElItems.Sum(i => i.AlışFiyatı * i.StokAdedi),
                TotalItems = inventory.Sum(i => i.StokAdedi),
                SıfırCount = sıfırItems.Sum(i => i.StokAdedi),
                İkinciElCount = ikinciElItems.Sum(i => i.StokAdedi)
            };

            return Ok(report);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating inventory value report for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while generating the inventory value report" });
        }
    }

    /// <summary>
    /// Generates a report of the most frequently repaired device models
    /// </summary>
    /// <param name="limit">Maximum number of devices to return (default: 10)</param>
    /// <returns>Top repairs report with device statistics</returns>
    /// <response code="200">Returns the top repairs report</response>
    /// <response code="401">If tenant ID is not found</response>
    /// <response code="500">If an internal server error occurs</response>
    [HttpGet("top-repairs")]
    [ProducesResponseType(typeof(TopRepairsReportDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<TopRepairsReportDto>> GetTopRepairsReport([FromQuery] int limit = 10)
    {
        try
        {
            var tenantId = _tenantContext.GetTenantId();
            if (string.IsNullOrEmpty(tenantId))
            {
                return Unauthorized(new { message = "TenantId not found" });
            }

            var servisCollection = _context.GetCollection<ServisKaydi>("servisKayitlari");
            var servisIslemCollection = _context.GetCollection<ServisIslem>("servisIslemleri");
            var envanterCollection = _context.GetCollection<Envanter>("envanter");

            // Get all service records for this tenant
            var servisFilter = Builders<ServisKaydi>.Filter.Eq(x => x.TenantId, tenantId);
            var servisRecords = await servisCollection.Find(servisFilter).ToListAsync();

            // Get all service operations for this tenant
            var islemFilter = Builders<ServisIslem>.Filter.Eq(x => x.TenantId, tenantId);
            var servisOperations = await servisIslemCollection.Find(islemFilter).ToListAsync();

            // Get all inventory items to map IMEI to device info
            var envanterFilter = Builders<Envanter>.Filter.Eq(x => x.TenantId, tenantId);
            var inventory = await envanterCollection.Find(envanterFilter).ToListAsync();

            // Create a dictionary for quick IMEI lookup
            var imeiToDevice = inventory.ToDictionary(
                i => i.IMEI,
                i => new { i.Marka, i.Model }
            );

            // Group service records by device (Marka + Model)
            var deviceRepairs = servisRecords
                .Where(s => imeiToDevice.ContainsKey(s.CihazIMEI))
                .GroupBy(s => new
                {
                    Marka = imeiToDevice[s.CihazIMEI].Marka,
                    Model = imeiToDevice[s.CihazIMEI].Model
                })
                .Select(g =>
                {
                    var servisIds = g.Select(s => s.Id).ToHashSet();
                    var relatedOperations = servisOperations
                        .Where(op => servisIds.Contains(op.ServisKayıtID))
                        .ToList();

                    return new DeviceRepairStatsDto
                    {
                        Marka = g.Key.Marka,
                        Model = g.Key.Model,
                        RepairCount = g.Count(),
                        TotalRepairCost = relatedOperations.Sum(op => op.Maliyet),
                        AverageRepairCost = relatedOperations.Any()
                            ? relatedOperations.Average(op => op.Maliyet)
                            : 0
                    };
                })
                .OrderByDescending(d => d.RepairCount)
                .Take(limit)
                .ToList();

            var report = new TopRepairsReportDto
            {
                TopDevices = deviceRepairs
            };

            return Ok(report);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating top repairs report for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while generating the top repairs report" });
        }
    }
}
