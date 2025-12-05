using System.Text.Json.Serialization;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class ServisKaydi : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; } = string.Empty;

    [BsonElement("musteriBilgisi")]
    [JsonPropertyName("musteriBilgisi")]
    public MusteriBilgi MüşteriBilgisi { get; set; } = new();

    [BsonElement("telefonMarka")]
    [JsonPropertyName("telefonMarka")]
    public string? TelefonMarka { get; set; }

    [BsonElement("cihazImei")]
    [JsonPropertyName("cihazImei")]
    public string CihazIMEI { get; set; } = string.Empty;

    [BsonElement("arizaAciklamasi")]
    [JsonPropertyName("arizaAciklamasi")]
    public string ArızaAçıklaması { get; set; } = string.Empty;

    [BsonElement("kayitTarihi")]
    [JsonPropertyName("kayitTarihi")]
    public DateTime KayıtTarihi { get; set; }

    [BsonElement("durum")]
    public string Durum { get; set; } = string.Empty;

    [BsonElement("islemPersoneli")]
    [JsonPropertyName("islemPersoneli")]
    public string? İşlemPersoneli { get; set; }

    [BsonElement("ucretTeklifi")]
    [JsonPropertyName("ucretTeklifi")]
    public decimal? ÜcretTeklifi { get; set; }

    [BsonElement("onaylandiMi")]
    [JsonPropertyName("onaylandiMi")]
    public bool OnaylandıMı { get; set; }

    [BsonElement("tamamlanmaTarihi")]
    [JsonPropertyName("tamamlanmaTarihi")]
    public DateTime? TamamlanmaTarihi { get; set; }
}
