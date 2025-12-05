using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class EnvanterUpdateDto
{
    public string? Marka { get; set; }
    public string? Model { get; set; }
    
    [JsonPropertyName("imei")]
    public string? IMEI { get; set; }
    
    public string? Durum { get; set; }
    public string? Kategori { get; set; }
    
    [JsonPropertyName("urunTipi")]
    public string? UrunTipi { get; set; }
    
    [JsonPropertyName("alisFiyati")]
    public decimal? AlışFiyatı { get; set; }
    
    [JsonPropertyName("satisFiyati")]
    public decimal? SatışFiyatı { get; set; }
    
    [JsonPropertyName("stokAdedi")]
    public int? StokAdedi { get; set; }
}
