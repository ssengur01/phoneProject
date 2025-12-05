using System.Text.Json.Serialization;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class CalintiTelefon : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; } = string.Empty;

    [BsonElement("imei")]
    [JsonPropertyName("imei")]
    public string IMEI { get; set; } = string.Empty;

    [BsonElement("marka")]
    [JsonPropertyName("marka")]
    public string Marka { get; set; } = string.Empty;

    [BsonElement("model")]
    [JsonPropertyName("model")]
    public string Model { get; set; } = string.Empty;

    [BsonElement("firmaAdi")]
    [JsonPropertyName("firmaAdi")]
    public string FirmaAdı { get; set; } = string.Empty;

    [BsonElement("bildirimTarihi")]
    [JsonPropertyName("bildirimTarihi")]
    public DateTime BildirimTarihi { get; set; } = DateTime.UtcNow;
}
