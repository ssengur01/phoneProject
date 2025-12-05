namespace MTYS.API.Models.DTOs;

/// <summary>
/// Registration request for creating a new user account
/// </summary>
public class RegisterRequest
{
    /// <summary>
    /// User's first name
    /// </summary>
    public string Ad { get; set; } = string.Empty;
    
    /// <summary>
    /// User's last name
    /// </summary>
    public string Soyad { get; set; } = string.Empty;
    
    /// <summary>
    /// User's email address (must be unique within tenant)
    /// </summary>
    public string Email { get; set; } = string.Empty;
    
    /// <summary>
    /// User's password (will be hashed before storage)
    /// </summary>
    public string Password { get; set; } = string.Empty;
    
    /// <summary>
    /// Tenant ID to associate the user with
    /// </summary>
    public string TenantId { get; set; } = string.Empty;
    
    /// <summary>
    /// User role (Admin or Personel, defaults to Personel)
    /// </summary>
    public string Rol { get; set; } = "Personel";
}
