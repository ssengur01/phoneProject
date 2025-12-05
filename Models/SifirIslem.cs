using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

/// <summary>
/// Zero (new) device purchase transaction model
/// </summary>
public class SifirIslem : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public required string TenantId { get; set; }

    [BsonElement("urunTipi")]
    public required string UrunTipi { get; set; } // Telefon, Tablet, Akıllı Saat, Aksesuar

    [BsonElement("marka")]
    public required string Marka { get; set; }

    [BsonElement("model")]
    public required string Model { get; set; }

    [BsonElement("imei")]
    public required string IMEI { get; set; }

    [BsonElement("tedarikci")]
    public required string Tedarikci { get; set; }

    [BsonElement("alisFiyati")]
    public required decimal AlisFiyati { get; set; }

    [BsonElement("satisFiyati")]
    public required decimal SatisFiyati { get; set; }

    [BsonElement("adet")]
    public required int Adet { get; set; }

    [BsonElement("faturaNo")]
    public string? FaturaNo { get; set; }

    [BsonElement("faturaDosyasi")]
    public string? FaturaDosyasi { get; set; } // File path

    [BsonElement("odemeTipi")]
    public required string OdemeTipi { get; set; } // Nakit, Kredi Kartı, Banka Transferi, Çek

    [BsonElement("aciklama")]
    public string? Aciklama { get; set; }

    [BsonElement("alisTarihi")]
    public DateTime AlisTarihi { get; set; } = DateTime.UtcNow;

    [BsonElement("durum")]
    public string Durum { get; set; } = "Stokta"; // Stokta, Satıldı

    [BsonElement("createdBy")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? CreatedBy { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
