using System.Text.Json.Serialization;
using MongoDB.Bson.Serialization.Attributes;

namespace MTYS.API.Models;

public class MusteriBilgi
{
    [BsonElement("adSoyad")]
    [JsonPropertyName("adSoyad")]
    public string AdSoyad { get; set; } = string.Empty;

    [BsonElement("telefon")]
    [JsonPropertyName("telefon")]
    public string Telefon { get; set; } = string.Empty;

    [BsonElement("email")]
    public string? Email { get; set; }

    [BsonElement("kimlikNo")]
    [JsonPropertyName("kimlikNo")]
    public string KimlikNo { get; set; } = string.Empty;
}
