using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MTYS.API.Models.Interfaces;

namespace MTYS.API.Models;

public class Kullanici : ITenantEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("tenantId")]
    [BsonRepresentation(BsonType.ObjectId)]
    [BsonIgnoreIfNull]
    public string? TenantId { get; set; }

    [BsonElement("ad")]
    public string Ad { get; set; } = string.Empty;

    [BsonElement("soyad")]
    public string Soyad { get; set; } = string.Empty;

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonElement("sifre")]
    public string Şifre { get; set; } = string.Empty;

    [BsonElement("rol")]
    public string Rol { get; set; } = string.Empty;

    [BsonElement("olusturmaTarihi")]
    public DateTime OlusturmaTarihi { get; set; }
}
