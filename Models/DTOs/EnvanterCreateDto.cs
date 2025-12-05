using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class EnvanterCreateDto
{
    public string Marka { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    
    [JsonPropertyName("imei")]
    public string IMEI { get; set; } = string.Empty;
    
    public string Durum { get; set; } = string.Empty;
    public string Kategori { get; set; } = string.Empty;
    
    [JsonPropertyName("urunTipi")]
    public string UrunTipi { get; set; } = "Telefon";
    
    [JsonPropertyName("alisFiyati")]
    public decimal AlışFiyatı { get; set; }
    
    [JsonPropertyName("satisFiyati")]
    public decimal SatışFiyatı { get; set; }
    
    [JsonPropertyName("stokAdedi")]
    public int StokAdedi { get; set; }
}
