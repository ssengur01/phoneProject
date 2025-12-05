using System.Text.Json.Serialization;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class ServisIslem : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; } = string.Empty;

    [BsonElement("servisKayitId")]
    [BsonRepresentation(BsonType.ObjectId)]
    [JsonPropertyName("servisKayitId")]
    public string ServisKayıtID { get; set; } = string.Empty;

    [BsonElement("islemTarihi")]
    [JsonPropertyName("islemTarihi")]
    public DateTime İşlemTarihi { get; set; }

    [BsonElement("aciklama")]
    [JsonPropertyName("aciklama")]
    public string Açıklama { get; set; } = string.Empty;

    [BsonElement("kullanilanYedekParca")]
    [BsonRepresentation(BsonType.ObjectId)]
    [JsonPropertyName("kullanilanYedekParca")]
    public string? KullanılanYedekParça { get; set; }

    [BsonElement("yedekParcaId")]
    [BsonRepresentation(BsonType.ObjectId)]
    [JsonPropertyName("yedekParcaId")]
    public string? YedekParcaId { get; set; }

    [BsonElement("islemTipi")]
    [JsonPropertyName("islemTipi")]
    public string İşlemTipi { get; set; } = string.Empty;

    [BsonElement("maliyet")]
    [JsonPropertyName("maliyet")]
    public decimal Maliyet { get; set; }
}
