using System.ComponentModel.DataAnnotations;

namespace MTYS.API.Models.DTOs;

/// <summary>
/// Login request containing user credentials
/// </summary>
public class LoginRequest
{
    /// <summary>
    /// User's email address
    /// </summary>
    [Required(ErrorMessage = "Email alanı zorunludur")]
    [EmailAddress(ErrorMessage = "Geçerli bir email adresi giriniz")]
    public string Email { get; set; } = string.Empty;
    
    /// <summary>
    /// User's password
    /// </summary>
    [Required(ErrorMessage = "Şifre alanı zorunludur")]
    [MinLength(6, ErrorMessage = "Şifre en az 6 karakter olmalıdır")]
    public string Password { get; set; } = string.Empty;
    
    /// <summary>
    /// User's role (Admin, Personel, Teknisyen) - Optional, will use user's actual role if not provided
    /// </summary>
    public string Role { get; set; } = string.Empty;
}
