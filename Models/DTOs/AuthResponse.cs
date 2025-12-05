namespace MTYS.API.Models.DTOs;

/// <summary>
/// Authentication response containing JWT token and user information
/// </summary>
public class AuthResponse
{
    /// <summary>
    /// JWT authentication token
    /// </summary>
    public string Token { get; set; } = string.Empty;
    
    /// <summary>
    /// Authenticated user information
    /// </summary>
    public UserInfo User { get; set; } = new();
    
    /// <summary>
    /// Tenant information for the authenticated user
    /// </summary>
    public TenantInfo Tenant { get; set; } = new();
}

/// <summary>
/// User information included in authentication response
/// </summary>
public class UserInfo
{
    /// <summary>
    /// User ID
    /// </summary>
    public string Id { get; set; } = string.Empty;
    
    /// <summary>
    /// User's first name
    /// </summary>
    public string Ad { get; set; } = string.Empty;
    
    /// <summary>
    /// User's last name
    /// </summary>
    public string Soyad { get; set; } = string.Empty;
    
    /// <summary>
    /// User's email address
    /// </summary>
    public string Email { get; set; } = string.Empty;
    
    /// <summary>
    /// User's role (Admin or Personel)
    /// </summary>
    public string Rol { get; set; } = string.Empty;
}

/// <summary>
/// Tenant information included in authentication response
/// </summary>
public class TenantInfo
{
    /// <summary>
    /// Tenant ID
    /// </summary>
    public string Id { get; set; } = string.Empty;
    
    /// <summary>
    /// Business name
    /// </summary>
    public string FirmaAdı { get; set; } = string.Empty;
    
    /// <summary>
    /// Subscription type (Basic, Premium, Enterprise)
    /// </summary>
    public string AbonelikTipi { get; set; } = string.Empty;
    
    /// <summary>
    /// Whether the tenant is active
    /// </summary>
    public bool AktifMi { get; set; }
}
