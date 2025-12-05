using System.Text.Json.Serialization;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class Envanter : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; } = string.Empty;

    [BsonElement("marka")]
    public string Marka { get; set; } = string.Empty;

    [BsonElement("model")]
    public string Model { get; set; } = string.Empty;

    [BsonElement("imei")]
    [JsonPropertyName("imei")]
    public string IMEI { get; set; } = string.Empty;

    [BsonElement("durum")]
    public string Durum { get; set; } = string.Empty;

    [BsonElement("kategori")]
    public string Kategori { get; set; } = string.Empty;

    [BsonElement("urunTipi")]
    [JsonPropertyName("urunTipi")]
    public string UrunTipi { get; set; } = "Telefon";

    [BsonElement("alisFiyati")]
    [JsonPropertyName("alisFiyati")]
    public decimal AlışFiyatı { get; set; }

    [BsonElement("satisFiyati")]
    [JsonPropertyName("satisFiyati")]
    public decimal SatışFiyatı { get; set; }

    [BsonElement("stokAdedi")]
    [JsonPropertyName("stokAdedi")]
    public int StokAdedi { get; set; }

    [BsonElement("olusturmaTarihi")]
    [JsonPropertyName("olusturmaTarihi")]
    public DateTime OlusturmaTarihi { get; set; }
}
