using System.ComponentModel.DataAnnotations;

namespace MTYS.API.Models.DTOs;

public class IkinciElIslemCreateDto
{
    [Required(ErrorMessage = "İşlem tipi gereklidir")]
    public string İşlemTipi { get; set; } = string.Empty;

    [Required(ErrorMessage = "Ürün ID gereklidir")]
    public string ÜrünID { get; set; } = string.Empty;

    [Required(ErrorMessage = "Müşteri bilgisi gereklidir")]
    public MusteriBilgiDto MüşteriBilgisi { get; set; } = new();

    public int? GarantiSüresi { get; set; }

    [Required(ErrorMessage = "Fiyat gereklidir")]
    [Range(0, double.MaxValue, ErrorMessage = "Fiyat 0'dan büyük olmalıdır")]
    public decimal Fiyat { get; set; }

    public string? KimlikBelgesiUrl { get; set; }
}

public class MusteriBilgiDto
{
    [Required(ErrorMessage = "Ad Soyad gereklidir")]
    [System.Text.Json.Serialization.JsonPropertyName("adSoyad")]
    public string AdSoyad { get; set; } = string.Empty;

    [Required(ErrorMessage = "Telefon gereklidir")]
    [System.Text.Json.Serialization.JsonPropertyName("telefon")]
    public string Telefon { get; set; } = string.Empty;

    [System.Text.Json.Serialization.JsonPropertyName("email")]
    public string? Email { get; set; }

    [Required(ErrorMessage = "Kimlik No gereklidir")]
    [System.Text.Json.Serialization.JsonPropertyName("kimlikNo")]
    public string KimlikNo { get; set; } = string.Empty;
}
