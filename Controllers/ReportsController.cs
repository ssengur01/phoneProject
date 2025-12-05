using Microsoft.AspNetCore.Mvc;
using MTYS.API.Services;

namespace MTYS.API.Controllers;

/// <summary>
/// Reports controller for analytics and statistics
/// </summary>
[Route("api/reports")]
public class ReportsController : BaseController
{
    private readonly IEnvanterService _envanterService;
    private readonly IIkinciElService _ikinciElService;
    private readonly IServisService _servisService;
    private readonly ILogger<ReportsController> _logger;

    public ReportsController(
        IEnvanterService envanterService,
        IIkinciElService ikinciElService,
        IServisService servisService,
        ILogger<ReportsController> logger)
    {
        _envanterService = envanterService;
        _ikinciElService = ikinciElService;
        _servisService = servisService;
        _logger = logger;
    }

    /// <summary>
    /// Get total inventory value
    /// </summary>
    [HttpGet("inventory-value")]
    public async Task<IActionResult> GetInventoryValue()
    {
        try
        {
            var items = await _envanterService.GetAllAsync();
            
            // Group by Durum (Sıfır vs 2. El)
            var sifirItems = items.Where(i => i.Durum == "Sıfır").ToList();
            var ikinciElItems = items.Where(i => i.Durum == "2. El").ToList();
            
            var sifirValue = sifirItems.Sum(i => i.AlışFiyatı * i.StokAdedi);
            var sifirCount = sifirItems.Sum(i => i.StokAdedi);
            
            var ikinciElValue = ikinciElItems.Sum(i => i.AlışFiyatı * i.StokAdedi);
            var ikinciElCount = ikinciElItems.Sum(i => i.StokAdedi);
            
            var totalValue = sifirValue + ikinciElValue;
            var totalItems = sifirCount + ikinciElCount;

            return Ok(new
            {
                totalInventoryValue = totalValue,
                totalItems = totalItems,
                averageValue = totalItems > 0 ? totalValue / totalItems : 0,
                sıfırValue = sifirValue,
                sıfırCount = sifirCount,
                ikinciElValue = ikinciElValue,
                ikinciElCount = ikinciElCount
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calculating inventory value for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while calculating inventory value" });
        }
    }

    /// <summary>
    /// Get revenue data for a date range
    /// </summary>
    [HttpGet("revenue")]
    public async Task<IActionResult> GetRevenue([FromQuery] DateTime? start, [FromQuery] DateTime? end)
    {
        try
        {
            var startDate = start ?? DateTime.UtcNow.AddYears(-1);
            var endDate = end ?? DateTime.UtcNow;

            var transactions = await _ikinciElService.GetAllAsync();
            
            // Filter by date range
            var transactionsInRange = transactions
                .Where(t => t.İşlemTarihi >= startDate && t.İşlemTarihi <= endDate)
                .ToList();

            // Separate purchases and sales
            var purchases = transactionsInRange.Where(t => t.İşlemTipi == "Alım").ToList();
            var sales = transactionsInRange.Where(t => t.İşlemTipi == "Satım").ToList();

            // Calculate totals
            var totalPurchaseRevenue = purchases.Sum(t => t.Fiyat);
            var totalSaleRevenue = sales.Sum(t => t.Fiyat);
            var netRevenue = totalSaleRevenue - totalPurchaseRevenue;

            // Group by month
            var monthlyData = transactionsInRange
                .GroupBy(t => new { t.İşlemTarihi.Year, t.İşlemTarihi.Month })
                .Select(g => new
                {
                    year = g.Key.Year,
                    month = g.Key.Month,
                    monthName = new DateTime(g.Key.Year, g.Key.Month, 1).ToString("MMM yyyy", new System.Globalization.CultureInfo("tr-TR")),
                    purchaseRevenue = g.Where(t => t.İşlemTipi == "Alım").Sum(t => t.Fiyat),
                    saleRevenue = g.Where(t => t.İşlemTipi == "Satım").Sum(t => t.Fiyat),
                    netRevenue = g.Where(t => t.İşlemTipi == "Satım").Sum(t => t.Fiyat) - g.Where(t => t.İşlemTipi == "Alım").Sum(t => t.Fiyat)
                })
                .OrderBy(x => x.year).ThenBy(x => x.month)
                .ToList();

            return Ok(new
            {
                startDate = startDate.ToString("yyyy-MM-dd"),
                endDate = endDate.ToString("yyyy-MM-dd"),
                totalPurchaseRevenue = totalPurchaseRevenue,
                totalPurchases = purchases.Count,
                totalSaleRevenue = totalSaleRevenue,
                totalSales = sales.Count,
                netRevenue = netRevenue,
                monthlyBreakdown = monthlyData
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calculating revenue for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while calculating revenue" });
        }
    }

    /// <summary>
    /// Get top repaired devices
    /// </summary>
    [HttpGet("top-repairs")]
    public async Task<IActionResult> GetTopRepairs([FromQuery] int limit = 10)
    {
        try
        {
            var serviceRecords = await _servisService.GetAllAsync();
            var inventory = await _envanterService.GetAllAsync();
            
            // Try to get service operations, but handle deserialization errors gracefully
            List<Models.ServisIslem> serviceOperations = new List<Models.ServisIslem>();
            try
            {
                var ops = await _servisService.GetAllServiceOperationsAsync();
                serviceOperations = ops.ToList();
            }
            catch (Exception opEx)
            {
                _logger.LogWarning(opEx, "Could not load service operations, continuing without cost data");
                // Continue without service operations - costs will be 0
            }
            
            // Group by IMEI and get device info from inventory
            var deviceRepairs = serviceRecords
                .GroupBy(s => s.CihazIMEI)
                .Select(g => {
                    var device = inventory.FirstOrDefault(i => i.IMEI == g.Key);
                    var deviceServices = g.Select(s => s.Id).ToList();
                    var deviceOperations = serviceOperations.Where(op => deviceServices.Contains(op.ServisKayıtID)).ToList();
                    
                    return new
                    {
                        imei = g.Key,
                        marka = device?.Marka ?? "Bilinmiyor",
                        model = device?.Model ?? "Bilinmiyor",
                        repairCount = g.Count(),
                        totalRepairCost = deviceOperations.Sum(op => op.Maliyet),
                        averageRepairCost = deviceOperations.Any() ? deviceOperations.Average(op => op.Maliyet) : 0,
                        lastService = g.Max(s => s.KayıtTarihi)
                    };
                })
                .OrderByDescending(x => x.repairCount)
                .Take(limit)
                .ToList();

            // Also get most common issues
            var commonIssues = serviceRecords
                .GroupBy(s => s.ArızaAçıklaması)
                .Select(g => new
                {
                    issue = g.Key,
                    count = g.Count()
                })
                .OrderByDescending(x => x.count)
                .Take(limit)
                .ToList();

            return Ok(new
            {
                topDevices = deviceRepairs,
                commonIssues = commonIssues,
                totalServices = serviceRecords.Count()
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting top repairs for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while getting repair statistics" });
        }
    }

    /// <summary>
    /// Get dashboard summary statistics
    /// </summary>
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        try
        {
            var inventory = await _envanterService.GetAllAsync();
            var transactions = await _ikinciElService.GetAllAsync();
            var services = await _servisService.GetAllAsync();

            var totalInventory = inventory.Sum(i => i.StokAdedi);
            var totalInventoryValue = await _envanterService.CalculateTotalInventoryValueAsync();
            
            var totalTransactions = transactions.Count();
            var totalSales = transactions.Count(t => t.İşlemTipi == "Satım");
            var totalPurchases = transactions.Count(t => t.İşlemTipi == "Alım");
            
            var totalServices = services.Count();
            var activeServices = services.Count(s => s.Durum != "Tamam" && s.Durum != "İade");
            var completedServices = services.Count(s => s.Durum == "Tamam");

            // Today's stats
            var today = DateTime.UtcNow.Date;
            var todaySales = transactions.Count(t => 
                t.İşlemTipi == "Satım" && 
                t.İşlemTarihi.Date == today);
            var todayRevenue = transactions
                .Where(t => t.İşlemTipi == "Satım" && t.İşlemTarihi.Date == today)
                .Sum(t => t.Fiyat);

            return Ok(new
            {
                inventory = new
                {
                    total = totalInventory,
                    value = totalInventoryValue
                },
                transactions = new
                {
                    total = totalTransactions,
                    sales = totalSales,
                    purchases = totalPurchases
                },
                services = new
                {
                    total = totalServices,
                    active = activeServices,
                    completed = completedServices
                },
                today = new
                {
                    sales = todaySales,
                    revenue = todayRevenue
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting summary for tenant: {TenantId}", GetTenantId());
            return StatusCode(500, new { message = "An error occurred while getting summary statistics" });
        }
    }
}
