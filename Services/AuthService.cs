using MongoDB.Driver;
using MTYS.API.Data;
using MTYS.API.Models;
using MTYS.API.Models.DTOs;
using BCrypt.Net;

namespace MTYS.API.Services;

public class AuthService : IAuthService
{
    private readonly IMongoDbContext _context;
    private readonly IJwtService _jwtService;
    private readonly IMongoCollection<Kullanici> _kullaniciCollection;
    private readonly IMongoCollection<Tenant> _tenantCollection;
    private readonly ILogger<AuthService> _logger;

    public AuthService(IMongoDbContext context, IJwtService jwtService, ILogger<AuthService> logger)
    {
        _context = context;
        _jwtService = jwtService;
        _logger = logger;
        _kullaniciCollection = _context.GetCollection<Kullanici>("kullanicilar");
        _tenantCollection = _context.GetCollection<Tenant>("tenants");
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request)
    {
        _logger.LogInformation("Login attempt for email: {Email}, role: {Role}", request.Email, request.Role);
        
        // Find user by email
        var user = await _kullaniciCollection
            .Find(u => u.Email == request.Email)
            .FirstOrDefaultAsync();

        if (user == null)
        {
            _logger.LogWarning("Login failed: User not found for email: {Email}", request.Email);
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // Verify password
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.Şifre))
        {
            _logger.LogWarning("Login failed: Invalid password for email: {Email}, UserId: {UserId}", 
                request.Email, user.Id);
            throw new UnauthorizedAccessException("Invalid email or password");
        }

        // If role is provided in request, validate it matches user's actual role
        // Otherwise, use the user's role from database
        if (!string.IsNullOrEmpty(request.Role))
        {
            if (!ValidateUserRole(user, request.Role))
            {
                _logger.LogWarning("Login failed: Role mismatch for email: {Email}, UserId: {UserId}, SelectedRole: {SelectedRole}, UserRole: {UserRole}", 
                    request.Email, user.Id, request.Role, user.Rol);
                throw new UnauthorizedAccessException("Bu kullanıcı için seçilen rol geçerli değil");
            }
        }

        // SuperAdmin doesn't have a tenant
        if (user.Rol == "SuperAdmin")
        {
            // Generate JWT token for SuperAdmin
            var superAdminToken = _jwtService.GenerateToken(user, null, user.Rol);

            _logger.LogInformation("SuperAdmin login successful for UserId: {UserId}, Email: {Email}", 
                user.Id, user.Email);

            return new AuthResponse
            {
                Token = superAdminToken,
                User = new UserInfo
                {
                    Id = user.Id,
                    Ad = user.Ad,
                    Soyad = user.Soyad,
                    Email = user.Email,
                    Rol = user.Rol
                },
                Tenant = new TenantInfo
                {
                    Id = "superadmin",
                    FirmaAdı = "Super Admin",
                    AbonelikTipi = "Unlimited",
                    AktifMi = true
                }
            };
        }

        // Get tenant and check if active (for regular users)
        if (string.IsNullOrEmpty(user.TenantId))
        {
            _logger.LogWarning("Login failed: User has no tenant for UserId: {UserId}", user.Id);
            throw new UnauthorizedAccessException("User has no tenant assigned");
        }

        var tenant = await _tenantCollection
            .Find(t => t.Id == user.TenantId)
            .FirstOrDefaultAsync();

        if (tenant == null)
        {
            _logger.LogWarning("Login failed: Tenant not found for UserId: {UserId}, TenantId: {TenantId}", 
                user.Id, user.TenantId);
            throw new UnauthorizedAccessException("Tenant not found");
        }

        if (!tenant.AktifMi)
        {
            _logger.LogWarning("Login failed: Inactive tenant for UserId: {UserId}, TenantId: {TenantId}, TenantName: {TenantName}", 
                user.Id, user.TenantId, tenant.FirmaAdı);
            throw new UnauthorizedAccessException("Tenant account is inactive");
        }

        // Generate JWT token
        var token = _jwtService.GenerateToken(user, user.TenantId, user.Rol);

        _logger.LogInformation("Login successful for UserId: {UserId}, Email: {Email}, TenantId: {TenantId}, Role: {Role}", 
            user.Id, user.Email, user.TenantId, user.Rol);

        return new AuthResponse
        {
            Token = token,
            User = new UserInfo
            {
                Id = user.Id,
                Ad = user.Ad,
                Soyad = user.Soyad,
                Email = user.Email,
                Rol = user.Rol
            },
            Tenant = new TenantInfo
            {
                Id = tenant.Id,
                FirmaAdı = tenant.FirmaAdı,
                AbonelikTipi = tenant.AbonelikTipi,
                AktifMi = tenant.AktifMi
            }
        };
    }

    private bool ValidateUserRole(Kullanici user, string selectedRole)
    {
        // Check if the selected role matches the user's actual role
        return string.Equals(user.Rol, selectedRole, StringComparison.OrdinalIgnoreCase);
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
    {
        _logger.LogInformation("Registration attempt for email: {Email}, TenantId: {TenantId}", 
            request.Email, request.TenantId);
        
        // Check if user already exists
        var existingUser = await _kullaniciCollection
            .Find(u => u.Email == request.Email)
            .FirstOrDefaultAsync();

        if (existingUser != null)
        {
            _logger.LogWarning("Registration failed: User already exists with email: {Email}", request.Email);
            throw new InvalidOperationException("User with this email already exists");
        }

        // Verify tenant exists and is active
        var tenant = await _tenantCollection
            .Find(t => t.Id == request.TenantId)
            .FirstOrDefaultAsync();

        if (tenant == null)
        {
            _logger.LogWarning("Registration failed: Tenant not found for TenantId: {TenantId}", request.TenantId);
            throw new InvalidOperationException("Tenant not found");
        }

        if (!tenant.AktifMi)
        {
            _logger.LogWarning("Registration failed: Inactive tenant for TenantId: {TenantId}, TenantName: {TenantName}", 
                request.TenantId, tenant.FirmaAdı);
            throw new InvalidOperationException("Tenant account is inactive");
        }

        // Hash password
        var hashedPassword = BCrypt.Net.BCrypt.HashPassword(request.Password);

        // Create new user
        var newUser = new Kullanici
        {
            TenantId = request.TenantId,
            Ad = request.Ad,
            Soyad = request.Soyad,
            Email = request.Email,
            Şifre = hashedPassword,
            Rol = request.Rol,
            OlusturmaTarihi = DateTime.UtcNow
        };

        await _kullaniciCollection.InsertOneAsync(newUser);

        _logger.LogInformation("Registration successful for UserId: {UserId}, Email: {Email}, TenantId: {TenantId}, Role: {Role}", 
            newUser.Id, newUser.Email, newUser.TenantId, newUser.Rol);

        // Generate JWT token
        var token = _jwtService.GenerateToken(newUser, newUser.TenantId, newUser.Rol);

        return new AuthResponse
        {
            Token = token,
            User = new UserInfo
            {
                Id = newUser.Id,
                Ad = newUser.Ad,
                Soyad = newUser.Soyad,
                Email = newUser.Email,
                Rol = newUser.Rol
            },
            Tenant = new TenantInfo
            {
                Id = tenant.Id,
                FirmaAdı = tenant.FirmaAdı,
                AbonelikTipi = tenant.AbonelikTipi,
                AktifMi = tenant.AktifMi
            }
        };
    }
}
