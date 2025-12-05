using System.ComponentModel.DataAnnotations;

namespace MTYS.API.Models.DTOs;

public class TenantDetailDto
{
    public string Id { get; set; } = string.Empty;
    public string FirmaAdi { get; set; } = string.Empty;
    public string? AbonelikTipi { get; set; }
    public bool AktifMi { get; set; }
    public DateTime BaslangicTarihi { get; set; }
    public DateTime? BitisTarihi { get; set; }
    public string? FaturaAdresi { get; set; }
    public string? VergiNo { get; set; }
    public int KalanGun { get; set; }
    public bool SureDoluyorMu { get; set; }
}

public class TenantCreateDto
{
    [Required(ErrorMessage = "Firma adı gereklidir")]
    [StringLength(200, MinimumLength = 2, ErrorMessage = "Firma adı 2-200 karakter arasında olmalıdır")]
    public string FirmaAdi { get; set; } = string.Empty;

    [Required(ErrorMessage = "Abonelik tipi gereklidir")]
    public string AbonelikTipi { get; set; } = "Basic";

    public string? FaturaAdresi { get; set; }
    
    public string? VergiNo { get; set; }

    [Required(ErrorMessage = "Abonelik süresi gereklidir")]
    [Range(1, 36, ErrorMessage = "Abonelik süresi 1-36 ay arasında olmalıdır")]
    public int AbonelikSuresiAy { get; set; } = 12;

    public bool AktifMi { get; set; } = true;

    // Admin user fields
    [Required(ErrorMessage = "Admin adı gereklidir")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Admin adı 2-100 karakter arasında olmalıdır")]
    public string AdminAd { get; set; } = string.Empty;

    [Required(ErrorMessage = "Admin soyadı gereklidir")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Admin soyadı 2-100 karakter arasında olmalıdır")]
    public string AdminSoyad { get; set; } = string.Empty;

    [Required(ErrorMessage = "Admin e-posta gereklidir")]
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi giriniz")]
    public string AdminEmail { get; set; } = string.Empty;

    [Required(ErrorMessage = "Admin şifresi gereklidir")]
    [StringLength(100, MinimumLength = 6, ErrorMessage = "Şifre en az 6 karakter olmalıdır")]
    public string AdminSifre { get; set; } = string.Empty;
}

public class TenantUpdateAdminDto
{
    public string? FirmaAdi { get; set; }
    public string? AbonelikTipi { get; set; }
    public string? FaturaAdresi { get; set; }
    public string? VergiNo { get; set; }
    public DateTime? BitisTarihi { get; set; }
    public bool? AktifMi { get; set; }
}

public class TenantStatusDto
{
    public bool AktifMi { get; set; }
}

public class ExtendSubscriptionDto
{
    [Required]
    [Range(1, 36, ErrorMessage = "Süre 1-36 ay arasında olmalıdır")]
    public int Months { get; set; }
}

public class SuperAdminStatsDto
{
    public int ToplamTenant { get; set; }
    public int AktifTenant { get; set; }
    public int PasifTenant { get; set; }
    public int SuresiDolanTenant { get; set; }
    public int SuresiDolmakUzereTenant { get; set; }
    public Dictionary<string, int> AbonelikTipiDagilimi { get; set; } = new();
}

public class TenantUserDto
{
    public string Id { get; set; } = string.Empty;
    public string Ad { get; set; } = string.Empty;
    public string Soyad { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Rol { get; set; } = string.Empty;
    public DateTime OlusturmaTarihi { get; set; }
}

public class UpdateUserDto
{
    [EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi giriniz")]
    public string? Email { get; set; }
    
    [StringLength(100, MinimumLength = 6, ErrorMessage = "Şifre en az 6 karakter olmalıdır")]
    public string? Sifre { get; set; }
}
