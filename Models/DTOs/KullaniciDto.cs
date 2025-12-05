using System.ComponentModel.DataAnnotations;

namespace MTYS.API.Models.DTOs;

public class KullaniciCreateDto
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

    [Required(ErrorMessage = "Şifre zorunludur")]
    [StringLength(100, MinimumLength = 6, ErrorMessage = "Şifre en az 6 karakter olmalıdır")]
    public required string Sifre { get; set; }

    [Required(ErrorMessage = "Rol zorunludur")]
    public required string Rol { get; set; }
}

public class KullaniciUpdateDto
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

    [Required(ErrorMessage = "Rol zorunludur")]
    public required string Rol { get; set; }

    [StringLength(100, MinimumLength = 6, ErrorMessage = "Şifre en az 6 karakter olmalıdır")]
    public string? Sifre { get; set; } // Optional for update
}
