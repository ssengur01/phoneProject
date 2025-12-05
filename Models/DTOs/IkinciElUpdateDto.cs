using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class IkinciElUpdateDto
{
    [JsonPropertyName("imei")]
    public string? IMEI { get; set; }

    [Required(ErrorMessage = "Müşteri bilgisi gereklidir")]
    [JsonPropertyName("musteriBilgisi")]
    public MusteriBilgiDto MüşteriBilgisi { get; set; } = new();

    [Required(ErrorMessage = "Fiyat gereklidir")]
    [Range(0, double.MaxValue, ErrorMessage = "Fiyat 0'dan büyük olmalıdır")]
    [JsonPropertyName("fiyat")]
    public decimal Fiyat { get; set; }

    [JsonPropertyName("odemeTipi")]
    public string? ÖdemeTipi { get; set; }

    [JsonPropertyName("garantiSuresi")]
    public int? GarantiSüresi { get; set; }
}
