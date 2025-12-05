using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace MTYS.API.Models.DTOs;

public class SifirIslemCreateDto
{
    [Required(ErrorMessage = "Ürün tipi zorunludur")]
    public required string UrunTipi { get; set; }

    [Required(ErrorMessage = "Marka zorunludur")]
    [StringLength(100, ErrorMessage = "Marka en fazla 100 karakter olabilir")]
    public required string Marka { get; set; }

    [Required(ErrorMessage = "Model zorunludur")]
    [StringLength(100, ErrorMessage = "Model en fazla 100 karakter olabilir")]
    public required string Model { get; set; }

    [Required(ErrorMessage = "IMEI zorunludur")]
    [StringLength(50, ErrorMessage = "IMEI en fazla 50 karakter olabilir")]
    public required string IMEI { get; set; }

    [Required(ErrorMessage = "Tedarikçi zorunludur")]
    [StringLength(200, ErrorMessage = "Tedarikçi en fazla 200 karakter olabilir")]
    public required string Tedarikci { get; set; }

    [Required(ErrorMessage = "Alış fiyatı zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Alış fiyatı 0'dan büyük olmalıdır")]
    public required decimal AlisFiyati { get; set; }

    [Required(ErrorMessage = "Satış fiyatı zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Satış fiyatı 0'dan büyük olmalıdır")]
    public required decimal SatisFiyati { get; set; }

    [Required(ErrorMessage = "Adet zorunludur")]
    [Range(1, int.MaxValue, ErrorMessage = "Adet en az 1 olmalıdır")]
    public required int Adet { get; set; }

    [StringLength(100, ErrorMessage = "Fatura no en fazla 100 karakter olabilir")]
    public string? FaturaNo { get; set; }

    [Required(ErrorMessage = "Ödeme tipi zorunludur")]
    public required string OdemeTipi { get; set; }

    [StringLength(500, ErrorMessage = "Açıklama en fazla 500 karakter olabilir")]
    public string? Aciklama { get; set; }

    public DateTime? AlisTarihi { get; set; }

    public IFormFile? FaturaDosyasi { get; set; }
}

public class SifirIslemUpdateDto
{
    [Required(ErrorMessage = "Ürün tipi zorunludur")]
    public required string UrunTipi { get; set; }

    [Required(ErrorMessage = "Marka zorunludur")]
    [StringLength(100, ErrorMessage = "Marka en fazla 100 karakter olabilir")]
    public required string Marka { get; set; }

    [Required(ErrorMessage = "Model zorunludur")]
    [StringLength(100, ErrorMessage = "Model en fazla 100 karakter olabilir")]
    public required string Model { get; set; }

    [Required(ErrorMessage = "IMEI zorunludur")]
    [StringLength(50, ErrorMessage = "IMEI en fazla 50 karakter olabilir")]
    public required string IMEI { get; set; }

    [Required(ErrorMessage = "Tedarikçi zorunludur")]
    [StringLength(200, ErrorMessage = "Tedarikçi en fazla 200 karakter olabilir")]
    public required string Tedarikci { get; set; }

    [Required(ErrorMessage = "Alış fiyatı zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Alış fiyatı 0'dan büyük olmalıdır")]
    public required decimal AlisFiyati { get; set; }

    [Required(ErrorMessage = "Satış fiyatı zorunludur")]
    [Range(0.01, double.MaxValue, ErrorMessage = "Satış fiyatı 0'dan büyük olmalıdır")]
    public required decimal SatisFiyati { get; set; }

    [Required(ErrorMessage = "Adet zorunludur")]
    [Range(1, int.MaxValue, ErrorMessage = "Adet en az 1 olmalıdır")]
    public required int Adet { get; set; }

    [StringLength(100, ErrorMessage = "Fatura no en fazla 100 karakter olabilir")]
    public string? FaturaNo { get; set; }

    [Required(ErrorMessage = "Ödeme tipi zorunludur")]
    public required string OdemeTipi { get; set; }

    [StringLength(500, ErrorMessage = "Açıklama en fazla 500 karakter olabilir")]
    public string? Aciklama { get; set; }

    public DateTime? AlisTarihi { get; set; }

    [Required(ErrorMessage = "Durum zorunludur")]
    public required string Durum { get; set; }

    public IFormFile? FaturaDosyasi { get; set; }
}
