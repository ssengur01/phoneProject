using System.Text.Json.Serialization;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class Tenant : IEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("firmaAdi")]
    [JsonPropertyName("firmaAdi")]
    public string FirmaAdı { get; set; } = string.Empty;

    [BsonElement("abonelikTipi")]
    [JsonPropertyName("abonelikTipi")]
    public string AbonelikTipi { get; set; } = string.Empty;

    [BsonElement("aktifMi")]
    [JsonPropertyName("aktifMi")]
    public bool AktifMi { get; set; }

    [BsonElement("baslangicTarihi")]
    [JsonPropertyName("baslangicTarihi")]
    public DateTime BaşlangıçTarihi { get; set; }

    [BsonElement("bitisTarihi")]
    [JsonPropertyName("bitisTarihi")]
    public DateTime? BitisTarihi { get; set; }

    [BsonElement("faturaAdresi")]
    [JsonPropertyName("faturaAdresi")]
    public string? FaturaAdresi { get; set; }

    [BsonElement("vergiNo")]
    [JsonPropertyName("vergiNo")]
    public string? VergiNo { get; set; }
}
