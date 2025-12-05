using System.ComponentModel.DataAnnotations;

namespace MTYS.API.Models.DTOs;

public class KasaCreateDto
{
    [Required(ErrorMessage = "İşlem tipi zorunludur")]
    [RegularExpression("^(Gelir|Gider)$", ErrorMessage = "İşlem tipi Gelir veya Gider olmalıdır")]
    public required string IslemTipi { get; set; }

    [Required(ErrorMessage = "Kategori zorunludur")]
    public required string Kategori { get; set; }

    [Required(ErrorMessage = "Tutar zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Tutar 0'dan büyük olmalıdır")]
    public required decimal Tutar { get; set; }

    [Required(ErrorMessage = "Açıklama zorunludur")]
    [StringLength(500, ErrorMessage = "Açıklama en fazla 500 karakter olabilir")]
    public required string Aciklama { get; set; }

    [Required(ErrorMessage = "Ödeme tipi zorunludur")]
    [RegularExpression("^(Nakit|Kredi Kartı|Banka Transferi|Çek)$", 
        ErrorMessage = "Geçersiz ödeme tipi")]
    public required string OdemeTipi { get; set; }

    [StringLength(100, ErrorMessage = "Referans en fazla 100 karakter olabilir")]
    public string? Referans { get; set; }

    public DateTime? Tarih { get; set; }
}

public class KasaUpdateDto
{
    [Required(ErrorMessage = "İşlem tipi zorunludur")]
    [RegularExpression("^(Gelir|Gider)$", ErrorMessage = "İşlem tipi Gelir veya Gider olmalıdır")]
    public required string IslemTipi { get; set; }

    [Required(ErrorMessage = "Kategori zorunludur")]
    public required string Kategori { get; set; }

    [Required(ErrorMessage = "Tutar zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Tutar 0'dan büyük olmalıdır")]
    public required decimal Tutar { get; set; }

    [Required(ErrorMessage = "Açıklama zorunludur")]
    [StringLength(500, ErrorMessage = "Açıklama en fazla 500 karakter olabilir")]
    public required string Aciklama { get; set; }

    [Required(ErrorMessage = "Ödeme tipi zorunludur")]
    [RegularExpression("^(Nakit|Kredi Kartı|Banka Transferi|Çek)$", 
        ErrorMessage = "Geçersiz ödeme tipi")]
    public required string OdemeTipi { get; set; }

    [StringLength(100, ErrorMessage = "Referans en fazla 100 karakter olabilir")]
    public string? Referans { get; set; }

    public DateTime? Tarih { get; set; }
}

public class KasaOzetDto
{
    public decimal ToplamGelir { get; set; }
    public decimal ToplamGider { get; set; }
    public decimal Bakiye { get; set; }
    public decimal NakitBakiye { get; set; }
    public decimal KrediKartiBakiye { get; set; }
    public decimal BankaTransferiBakiye { get; set; }
    public decimal CekBakiye { get; set; }
}
