using System.ComponentModel.DataAnnotations;

namespace MTYS.API.Models.DTOs;

public class PersonelCreateDto
{
    [Required(ErrorMessage = "Ad zorunludur")]
    [StringLength(100, ErrorMessage = "Ad en fazla 100 karakter olabilir")]
    public required string Ad { get; set; }

    [Required(ErrorMessage = "Soyad zorunludur")]
    [StringLength(100, ErrorMessage = "Soyad en fazla 100 karakter olabilir")]
    public required string Soyad { get; set; }

    [Required(ErrorMessage = "Email zorunludur")]
    [EmailAddress(ErrorMessage = "Geçerli bir email adresi giriniz")]
    public required string Email { get; set; }

    [Required(ErrorMessage = "Telefon zorunludur")]
    [Phone(ErrorMessage = "Geçerli bir telefon numarası giriniz")]
    public required string Telefon { get; set; }

    [Required(ErrorMessage = "Pozisyon zorunludur")]
    [StringLength(100, ErrorMessage = "Pozisyon en fazla 100 karakter olabilir")]
    public required string Pozisyon { get; set; }

    [StringLength(100, ErrorMessage = "Departman en fazla 100 karakter olabilir")]
    public string? Departman { get; set; }

    [Range(0, double.MaxValue, ErrorMessage = "Maaş negatif olamaz")]
    public decimal? Maas { get; set; }

    public DateTime? IseBaslamaTarihi { get; set; }

    [StringLength(500, ErrorMessage = "Adres en fazla 500 karakter olabilir")]
    public string? Adres { get; set; }

    [StringLength(11, MinimumLength = 11, ErrorMessage = "TC Kimlik No 11 karakter olmalıdır")]
    public string? TcKimlikNo { get; set; }

    [StringLength(1000, ErrorMessage = "Notlar en fazla 1000 karakter olabilir")]
    public string? Notlar { get; set; }
}

public class PersonelUpdateDto
{
    [Required(ErrorMessage = "Ad zorunludur")]
    [StringLength(100, ErrorMessage = "Ad en fazla 100 karakter olabilir")]
    public required string Ad { get; set; }

    [Required(ErrorMessage = "Soyad zorunludur")]
    [StringLength(100, ErrorMessage = "Soyad en fazla 100 karakter olabilir")]
    public required string Soyad { get; set; }

    [Required(ErrorMessage = "Email zorunludur")]
    [EmailAddress(ErrorMessage = "Geçerli bir email adresi giriniz")]
    public required string Email { get; set; }

    [Required(ErrorMessage = "Telefon zorunludur")]
    [Phone(ErrorMessage = "Geçerli bir telefon numarası giriniz")]
    public required string Telefon { get; set; }

    [Required(ErrorMessage = "Pozisyon zorunludur")]
    [StringLength(100, ErrorMessage = "Pozisyon en fazla 100 karakter olabilir")]
    public required string Pozisyon { get; set; }

    [StringLength(100, ErrorMessage = "Departman en fazla 100 karakter olabilir")]
    public string? Departman { get; set; }

    [Range(0, double.MaxValue, ErrorMessage = "Maaş negatif olamaz")]
    public decimal? Maas { get; set; }

    public DateTime? IseBaslamaTarihi { get; set; }

    [Required(ErrorMessage = "Durum zorunludur")]
    public required string Durum { get; set; }

    [StringLength(500, ErrorMessage = "Adres en fazla 500 karakter olabilir")]
    public string? Adres { get; set; }

    [StringLength(11, MinimumLength = 11, ErrorMessage = "TC Kimlik No 11 karakter olmalıdır")]
    public string? TcKimlikNo { get; set; }

    [StringLength(1000, ErrorMessage = "Notlar en fazla 1000 karakter olabilir")]
    public string? Notlar { get; set; }
}
