using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class TenantUpdateDto
{
    [JsonPropertyName("firmaAdi")]
    public string? FirmaAdı { get; set; }
    
    [JsonPropertyName("faturaAdresi")]
    public string? FaturaAdresi { get; set; }
    
    [JsonPropertyName("vergiNo")]
    public string? VergiNo { get; set; }
}
