using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class ServisIslemCreateDto
{
    [JsonPropertyName("servisKayitId")]
    public string ServisKayıtID { get; set; } = string.Empty;
    
    [JsonPropertyName("aciklama")]
    public string Açıklama { get; set; } = string.Empty;
    
    [JsonPropertyName("kullanilanYedekParca")]
    public string? KullanılanYedekParça { get; set; }
    
    [JsonPropertyName("yedekParcaId")]
    public string? YedekParcaId { get; set; }
    
    [JsonPropertyName("islemTipi")]
    public string İşlemTipi { get; set; } = string.Empty;
    
    public decimal Maliyet { get; set; }
}
