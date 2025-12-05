using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using MTYS.API.Data;
using MTYS.API.Middleware;
using MTYS.API.Repositories;
using MTYS.API.Services;
using Serilog;
using Serilog.Events;

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft", LogEventLevel.Warning)
    .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
    .MinimumLevel.Override("System", LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithThreadId()
    .Enrich.WithProperty("Application", "MTYS")
    .WriteTo.Console(
        outputTemplate: "[{Timestamp:HH:mm:ss} {Level:u3}] {Message:lj} {Properties:j}{NewLine}{Exception}")
    .WriteTo.File(
        path: "logs/mtys-.log",
        rollingInterval: RollingInterval.Day,
        outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz} [{Level:u3}] {Message:lj} {Properties:j}{NewLine}{Exception}",
        retainedFileCountLimit: 30)
    .CreateLogger();

try
{
    Log.Information("Starting MTYS API application");

var builder = WebApplication.CreateBuilder(args);

// Use Serilog for logging
builder.Host.UseSerilog();

// Add services to the container.
// Configure MongoDB
builder.Services.Configure<MongoDbSettings>(options =>
{
    options.ConnectionString = builder.Configuration.GetConnectionString("MongoDB") 
        ?? throw new InvalidOperationException("MongoDB connection string is not configured");
    options.DatabaseName = builder.Configuration.GetSection("MongoDbSettings:DatabaseName").Value 
        ?? throw new InvalidOperationException("MongoDB database name is not configured");
});

builder.Services.AddSingleton<IMongoDbContext, MongoDbContext>();
builder.Services.AddSingleton<MongoDbIndexInitializer>();

// Register HttpContextAccessor for TenantContext
builder.Services.AddHttpContextAccessor();

// Register Repositories
builder.Services.AddScoped<ITenantRepository, TenantRepositoryImpl>();
builder.Services.AddScoped<IKullaniciRepository, KullaniciRepository>();
builder.Services.AddScoped<IEnvanterRepository, EnvanterRepository>();
builder.Services.AddScoped<IIkinciElRepository, IkinciElRepository>();
builder.Services.AddScoped<IServisRepository, ServisRepository>();
builder.Services.AddScoped<IServisIslemRepository, ServisIslemRepository>();
builder.Services.AddScoped<IKasaRepository, KasaRepository>();
builder.Services.AddScoped<ISifirIslemRepository, SifirIslemRepository>();
builder.Services.AddScoped<IPersonelRepository, PersonelRepository>();
builder.Services.AddScoped<IYedekParcaRepository, YedekParcaRepository>();
builder.Services.AddScoped<ICalintiTelefonRepository, CalintiTelefonRepository>();

// Configure Notification Settings
builder.Services.Configure<MTYS.API.Models.Configuration.SmtpSettings>(
    builder.Configuration.GetSection("SmtpSettings"));
builder.Services.Configure<MTYS.API.Models.Configuration.SmsSettings>(
    builder.Configuration.GetSection("SmsSettings"));
builder.Services.Configure<MTYS.API.Models.Configuration.NotificationSettings>(
    builder.Configuration.GetSection("NotificationSettings"));

// Register HttpClient for NotificationService
builder.Services.AddHttpClient<INotificationService, NotificationService>();

// Register Business Services
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITenantContext, TenantContext>();
builder.Services.AddScoped<ITenantService, TenantService>();
builder.Services.AddScoped<IEnvanterService, EnvanterService>();
builder.Services.AddScoped<IIkinciElService, IkinciElService>();
builder.Services.AddScoped<IServisService, ServisService>();
builder.Services.AddScoped<IKasaService, KasaService>();
builder.Services.AddScoped<ISifirIslemService, SifirIslemService>();
builder.Services.AddScoped<IPersonelService, PersonelService>();
builder.Services.AddScoped<IKullaniciManagementService, KullaniciManagementService>();
builder.Services.AddScoped<IYedekParcaService, YedekParcaService>();
builder.Services.AddScoped<IImeiSorgulamaService, ImeiSorgulamaService>();

// Configure JWT Authentication
var jwtSecret = builder.Configuration["JwtSettings:Secret"] 
    ?? throw new InvalidOperationException("JWT Secret is not configured");
var jwtIssuer = builder.Configuration["JwtSettings:Issuer"] 
    ?? throw new InvalidOperationException("JWT Issuer is not configured");
var jwtAudience = builder.Configuration["JwtSettings:Audience"] 
    ?? throw new InvalidOperationException("JWT Audience is not configured");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
        ValidateIssuer = true,
        ValidIssuer = jwtIssuer,
        ValidateAudience = true,
        ValidAudience = jwtAudience,
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero,
        RoleClaimType = System.Security.Claims.ClaimTypes.Role
    };
});

builder.Services.AddAuthorization();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
            builder.Configuration.GetSection("CorsSettings:AllowedOrigins").Get<string[]>() 
            ?? new[] { "http://localhost:5173", "http://localhost:3000" })
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

// Add controllers with JSON options
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

// Configure Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    { 
        Title = "MTYS API", 
        Version = "v1",
        Description = "Mobil Ticaret Yönetim Sistemi - Multi-tenant SaaS platform for mobile device sales and service management",
        Contact = new Microsoft.OpenApi.Models.OpenApiContact
        { 
            Name = "MTYS Support",
            Email = "support@mtys.com"
        }
    });

    // Add JWT Authentication support
    c.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token in the text input below. Example: 'Bearer 12345abcdef'",
        Name = "Authorization",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });

    // Include XML comments
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath))
    {
        c.IncludeXmlComments(xmlPath);
    }
});

var app = builder.Build();

// Configure the HTTP request pipeline.
// Add GlobalExceptionMiddleware first to catch all exceptions
app.UseMiddleware<GlobalExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "MTYS API v1");
        options.RoutePrefix = "swagger";
    });
}

app.UseHttpsRedirection();

// Enable static files for uploads
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(
        Path.Combine(builder.Environment.ContentRootPath, "uploads")),
    RequestPath = "/uploads"
});

// Enable CORS
app.UseCors("AllowFrontend");

// Add Serilog request logging
app.UseSerilogRequestLogging(options =>
{
    options.MessageTemplate = "HTTP {RequestMethod} {RequestPath} responded {StatusCode} in {Elapsed:0.0000}ms";
    options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
    {
        diagnosticContext.Set("RequestHost", httpContext.Request.Host.Value);
        diagnosticContext.Set("RequestScheme", httpContext.Request.Scheme);
        diagnosticContext.Set("UserAgent", httpContext.Request.Headers["User-Agent"].ToString());
        
        var tenantId = httpContext.Items["TenantId"]?.ToString();
        if (!string.IsNullOrEmpty(tenantId))
        {
            diagnosticContext.Set("TenantId", tenantId);
        }
        
        var userId = httpContext.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            diagnosticContext.Set("UserId", userId);
        }
    };
});

app.UseAuthentication();

// Add TenantMiddleware after authentication
app.UseMiddleware<TenantMiddleware>();

app.UseAuthorization();

app.MapControllers();

// Initialize database (indexes and seed data)
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    
    try
    {
        await DatabaseInitializer.InitializeDatabaseAsync(services, logger);
        
        // Note: Database cleanup and date fixes have been completed
        // Uncomment below if needed in the future:
        // await DropMtysDatabase.DropAsync(logger);
        // var mongoContext = services.GetRequiredService<IMongoDbContext>();
        // await FixTenantDates.FixDatesAsync(mongoContext, logger);
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Failed to initialize database. Application will continue but may not function correctly.");
    }
}

app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
