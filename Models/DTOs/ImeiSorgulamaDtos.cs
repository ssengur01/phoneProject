using System.Text.Json.Serialization;

namespace MTYS.API.Models.DTOs;

public class ImeiSorgulamaResultDto
{
    [JsonPropertyName("imei")]
    public string IMEI { get; set; } = string.Empty;

    [JsonPropertyName("calintiTelefon")]
    public ImeiCalintiTelefonDto? CalintiTelefon { get; set; }

    [JsonPropertyName("envanter")]
    public List<ImeiEnvanterDto>? Envanter { get; set; }

    [JsonPropertyName("servisKayitlari")]
    public List<ImeiServisDto>? ServisKayitlari { get; set; }

    [JsonPropertyName("ikinciElIslemler")]
    public List<ImeiIkinciElDto>? IkinciElIslemler { get; set; }

    [JsonPropertyName("sifirIslemler")]
    public List<ImeiSifirIslemDto>? SifirIslemler { get; set; }

    [JsonPropertyName("toplamKayit")]
    public int ToplamKayit { get; set; }
}

public class ImeiEnvanterDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("marka")]
    public string Marka { get; set; } = string.Empty;

    [JsonPropertyName("model")]
    public string Model { get; set; } = string.Empty;

    [JsonPropertyName("stokAdedi")]
    public int StokAdedi { get; set; }

    [JsonPropertyName("alisFiyati")]
    public decimal AlisFiyati { get; set; }

    [JsonPropertyName("satisFiyati")]
    public decimal SatisFiyati { get; set; }

    [JsonPropertyName("sirketAdi")]
    public string? SirketAdi { get; set; }

    [JsonPropertyName("tenantId")]
    public string? TenantId { get; set; }
}

public class ImeiServisDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("musteriAdi")]
    public string MusteriAdi { get; set; } = string.Empty;

    [JsonPropertyName("telefon")]
    public string Telefon { get; set; } = string.Empty;

    [JsonPropertyName("ariza")]
    public string Ariza { get; set; } = string.Empty;

    [JsonPropertyName("durum")]
    public string Durum { get; set; } = string.Empty;

    [JsonPropertyName("kayitTarihi")]
    public DateTime KayitTarihi { get; set; }

    [JsonPropertyName("sirketAdi")]
    public string? SirketAdi { get; set; }

    [JsonPropertyName("tenantId")]
    public string? TenantId { get; set; }
}

public class ImeiIkinciElDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("islemTipi")]
    public string IslemTipi { get; set; } = string.Empty;

    [JsonPropertyName("musteriAdi")]
    public string MusteriAdi { get; set; } = string.Empty;

    [JsonPropertyName("telefon")]
    public string Telefon { get; set; } = string.Empty;

    [JsonPropertyName("fiyat")]
    public decimal Fiyat { get; set; }

    [JsonPropertyName("islemTarihi")]
    public DateTime IslemTarihi { get; set; }

    [JsonPropertyName("sirketAdi")]
    public string? SirketAdi { get; set; }

    [JsonPropertyName("tenantId")]
    public string? TenantId { get; set; }
}

public class ImeiSifirIslemDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("islemTipi")]
    public string IslemTipi { get; set; } = string.Empty;

    [JsonPropertyName("musteriAdi")]
    public string MusteriAdi { get; set; } = string.Empty;

    [JsonPropertyName("telefon")]
    public string Telefon { get; set; } = string.Empty;

    [JsonPropertyName("fiyat")]
    public decimal Fiyat { get; set; }

    [JsonPropertyName("islemTarihi")]
    public DateTime IslemTarihi { get; set; }

    [JsonPropertyName("sirketAdi")]
    public string? SirketAdi { get; set; }

    [JsonPropertyName("tenantId")]
    public string? TenantId { get; set; }
}

public class ImeiListResultDto
{
    [JsonPropertyName("imeiKayitlari")]
    public List<ImeiKayitDto> ImeiKayitlari { get; set; } = new();

    [JsonPropertyName("toplamKayit")]
    public int ToplamKayit { get; set; }

    [JsonPropertyName("sayfa")]
    public int Sayfa { get; set; }

    [JsonPropertyName("sayfaBoyutu")]
    public int SayfaBoyutu { get; set; }

    [JsonPropertyName("toplamSayfa")]
    public int ToplamSayfa { get; set; }
}

public class ImeiCalintiTelefonDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("imei")]
    public string IMEI { get; set; } = string.Empty;

    [JsonPropertyName("marka")]
    public string Marka { get; set; } = string.Empty;

    [JsonPropertyName("model")]
    public string Model { get; set; } = string.Empty;

    [JsonPropertyName("bildirimTarihi")]
    public DateTime BildirimTarihi { get; set; }

    [JsonPropertyName("aciklama")]
    public string Aciklama { get; set; } = string.Empty;

    [JsonPropertyName("sirketAdi")]
    public string SirketAdi { get; set; } = string.Empty;
}

public class ImeiKayitDto
{
    [JsonPropertyName("imei")]
    public string IMEI { get; set; } = string.Empty;

    [JsonPropertyName("kaynak")]
    public string Kaynak { get; set; } = string.Empty; // Envanter, Servis, İkinci El, Sıfır

    [JsonPropertyName("urunBilgisi")]
    public string UrunBilgisi { get; set; } = string.Empty;

    [JsonPropertyName("tarih")]
    public DateTime Tarih { get; set; }
}
