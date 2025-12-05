using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class ServisKaydiCreateDto
{
    [JsonPropertyName("musteriBilgisi")]
    public MusteriBilgiDto MüşteriBilgisi { get; set; } = new();
    
    [JsonPropertyName("cihazImei")]
    public string CihazIMEI { get; set; } = string.Empty;
    
    [JsonPropertyName("arizaAciklamasi")]
    public string ArızaAçıklaması { get; set; } = string.Empty;
    
    [JsonPropertyName("islemPersoneli")]
    public string? İşlemPersoneli { get; set; }
    
    [JsonPropertyName("ucretTeklifi")]
    public decimal? ÜcretTeklifi { get; set; }
}
