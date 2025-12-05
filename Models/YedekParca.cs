using System.Text.Json.Serialization;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class YedekParca : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string TenantId { get; set; } = string.Empty;

    [BsonElement("parcaAdi")]
    [JsonPropertyName("parcaAdi")]
    public string ParcaAdi { get; set; } = string.Empty;

    [BsonElement("kategori")]
    public string Kategori { get; set; } = string.Empty;

    [BsonElement("uyumluMarka")]
    [JsonPropertyName("uyumluMarka")]
    public string UyumluMarka { get; set; } = string.Empty;

    [BsonElement("uyumluModel")]
    [JsonPropertyName("uyumluModel")]
    public string UyumluModel { get; set; } = string.Empty;

    [BsonElement("stokAdedi")]
    [JsonPropertyName("stokAdedi")]
    public int StokAdedi { get; set; }

    [BsonElement("birimFiyat")]
    [JsonPropertyName("birimFiyat")]
    public decimal BirimFiyat { get; set; }

    [BsonElement("firmaAdi")]
    [JsonPropertyName("firmaAdi")]
    public string? FirmaAdi { get; set; }

    [BsonElement("tedarikTarihi")]
    [JsonPropertyName("tedarikTarihi")]
    public DateTime? TedarikTarihi { get; set; }

    [BsonElement("aciklama")]
    public string? Aciklama { get; set; }

    [BsonElement("olusturmaTarihi")]
    [JsonPropertyName("olusturmaTarihi")]
    public DateTime OlusturmaTarihi { get; set; }

    [BsonElement("guncellemeTarihi")]
    [JsonPropertyName("guncellemeTarihi")]
    public DateTime? GuncellemeTarihi { get; set; }
}
