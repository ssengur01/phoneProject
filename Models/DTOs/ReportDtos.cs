namespace MTYS.API.Models.DTOs;

public class RevenueReportDto
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal TotalPurchaseRevenue { get; set; }
    public decimal TotalSaleRevenue { get; set; }
    public decimal NetRevenue { get; set; }
    public int TotalPurchases { get; set; }
    public int TotalSales { get; set; }
    public List<MonthlyRevenueDto> MonthlyBreakdown { get; set; } = new();
}

public class MonthlyRevenueDto
{
    public int Year { get; set; }
    public int Month { get; set; }
    public string MonthName { get; set; } = string.Empty;
    public decimal PurchaseRevenue { get; set; }
    public decimal SaleRevenue { get; set; }
    public decimal NetRevenue { get; set; }
}

public class InventoryValueReportDto
{
    public decimal TotalInventoryValue { get; set; }
    public decimal SıfırValue { get; set; }
    public decimal İkinciElValue { get; set; }
    public int TotalItems { get; set; }
    public int SıfırCount { get; set; }
    public int İkinciElCount { get; set; }
}

public class TopRepairsReportDto
{
    public List<DeviceRepairStatsDto> TopDevices { get; set; } = new();
}

public class DeviceRepairStatsDto
{
    public string Marka { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int RepairCount { get; set; }
    public decimal AverageRepairCost { get; set; }
    public decimal TotalRepairCost { get; set; }
}
