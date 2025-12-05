using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class YedekParcaCreateDto
{
    [JsonPropertyName("parcaAdi")]
    public string ParcaAdi { get; set; } = string.Empty;
    
    public string Kategori { get; set; } = string.Empty;
    
    [JsonPropertyName("uyumluMarka")]
    public string UyumluMarka { get; set; } = string.Empty;
    
    [JsonPropertyName("uyumluModel")]
    public string UyumluModel { get; set; } = string.Empty;
    
    [JsonPropertyName("stokAdedi")]
    public int StokAdedi { get; set; }
    
    [JsonPropertyName("birimFiyat")]
    public decimal BirimFiyat { get; set; }
    
    [JsonPropertyName("firmaAdi")]
    public string? FirmaAdi { get; set; }
    
    [JsonPropertyName("tedarikTarihi")]
    public DateTime? TedarikTarihi { get; set; }
    
    public string? Aciklama { get; set; }
}
