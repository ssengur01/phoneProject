using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class IkinciElAlimDto
{
    [Required(ErrorMessage = "Ürün ID gereklidir")]
    [JsonPropertyName("urunId")]
    public string ÜrünID { get; set; } = string.Empty;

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

    [JsonPropertyName("takas")]
    public bool Takas { get; set; }

    [JsonPropertyName("kimlikBelgesiUrl")]
    public string? KimlikBelgesiUrl { get; set; }
}
