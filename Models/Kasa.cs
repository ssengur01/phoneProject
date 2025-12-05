using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

/// <summary>
/// Cash register transaction model for tracking income and expenses
/// </summary>
public class Kasa : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public required string TenantId { get; set; }

    [BsonElement("islemTipi")]
    public required string IslemTipi { get; set; } // Gelir, Gider

    [BsonElement("kategori")]
    public required string Kategori { get; set; } // Satış, Alım, Servis Geliri, Kira, Maaş, Fatura, Diğer

    [BsonElement("tutar")]
    public required decimal Tutar { get; set; }

    [BsonElement("aciklama")]
    public required string Aciklama { get; set; }

    [BsonElement("odemeTipi")]
    public required string OdemeTipi { get; set; } // Nakit, Kredi Kartı, Banka Transferi, Çek

    [BsonElement("referans")]
    public string? Referans { get; set; }

    [BsonElement("tarih")]
    public DateTime Tarih { get; set; } = DateTime.UtcNow;

    [BsonElement("createdBy")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? CreatedBy { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
