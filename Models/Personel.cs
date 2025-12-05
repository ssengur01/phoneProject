using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

/// <summary>
/// Personnel/Employee model for tenant-specific staff management
/// </summary>
public class Personel : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public required string TenantId { get; set; }

    [BsonElement("ad")]
    public required string Ad { get; set; }

    [BsonElement("soyad")]
    public required string Soyad { get; set; }

    [BsonElement("email")]
    public required string Email { get; set; }

    [BsonElement("telefon")]
    public required string Telefon { get; set; }

    [BsonElement("pozisyon")]
    public required string Pozisyon { get; set; } // Satış Danışmanı, Teknisyen, Müdür, vb.

    [BsonElement("departman")]
    public string? Departman { get; set; }

    [BsonElement("maas")]
    public decimal? Maas { get; set; }

    [BsonElement("iseBaslamaTarihi")]
    public DateTime IseBaslamaTarihi { get; set; }

    [BsonElement("durum")]
    public string Durum { get; set; } = "Aktif"; // Aktif, Pasif, İzinli

    [BsonElement("adres")]
    public string? Adres { get; set; }

    [BsonElement("tcKimlikNo")]
    public string? TcKimlikNo { get; set; }

    [BsonElement("notlar")]
    public string? Notlar { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
