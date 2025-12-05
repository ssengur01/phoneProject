using System.Text.Json.Serialization;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class IkinciElIslem : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; } = string.Empty;

    [BsonElement("islemTipi")]
    [JsonPropertyName("islemTipi")]
    public string İşlemTipi { get; set; } = string.Empty;

    [BsonElement("urunId")]
    [BsonRepresentation(BsonType.ObjectId)]
    [JsonPropertyName("urunId")]
    public string ÜrünID { get; set; } = string.Empty;

    [BsonElement("imei")]
    [JsonPropertyName("imei")]
    public string? IMEI { get; set; }

    [BsonElement("musteriBilgisi")]
    [JsonPropertyName("musteriBilgisi")]
    public MusteriBilgi MüşteriBilgisi { get; set; } = new();

    [BsonElement("islemTarihi")]
    [JsonPropertyName("islemTarihi")]
    public DateTime İşlemTarihi { get; set; }

    [BsonElement("garantiSuresi")]
    [JsonPropertyName("garantiSuresi")]
    public int? GarantiSüresi { get; set; }

    [BsonElement("fiyat")]
    [JsonPropertyName("fiyat")]
    public decimal Fiyat { get; set; }

    [BsonElement("odemeTipi")]
    [JsonPropertyName("odemeTipi")]
    public string? ÖdemeTipi { get; set; }

    [BsonElement("takas")]
    [JsonPropertyName("takas")]
    public bool Takas { get; set; }

    [BsonElement("kimlikBelgesiUrl")]
    [JsonPropertyName("kimlikBelgesiUrl")]
    public string? KimlikBelgesiUrl { get; set; }
}
