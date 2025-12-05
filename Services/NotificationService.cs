using System.Net;
using System.Net.Mail;
using System.Text;
using Microsoft.Extensions.Options;
using MTYS.API.Models;
using MTYS.API.Models.Configuration;

namespace MTYS.API.Services;

public class NotificationService : INotificationService
{
    private readonly ILogger<NotificationService> _logger;
    private readonly SmtpSettings _smtpSettings;
    private readonly SmsSettings _smsSettings;
    private readonly NotificationSettings _notificationSettings;
    private readonly HttpClient _httpClient;

    public NotificationService(
        ILogger<NotificationService> logger,
        IOptions<SmtpSettings> smtpSettings,
        IOptions<SmsSettings> smsSettings,
        IOptions<NotificationSettings> notificationSettings,
        HttpClient httpClient)
    {
        _logger = logger;
        _smtpSettings = smtpSettings.Value;
        _smsSettings = smsSettings.Value;
        _notificationSettings = notificationSettings.Value;
        _httpClient = httpClient;
    }

    public async Task SendSmsAsync(string phoneNumber, string message)
    {
        if (!_notificationSettings.EnableNotifications)
        {
            _logger.LogInformation("Notifications disabled. SMS not sent to {PhoneNumber}", phoneNumber);
            return;
        }

        if (_notificationSettings.SmsProvider == "Mock")
        {
            _logger.LogInformation("Mock SMS sent to {PhoneNumber}: {Message}", phoneNumber, message);
            return;
        }

        try
        {
            // Netgsm entegrasyonu
            if (_smsSettings.Provider == "Netgsm")
            {
                await SendNetgsmSmsAsync(phoneNumber, message);
            }
            else
            {
                _logger.LogWarning("Unknown SMS provider: {Provider}", _smsSettings.Provider);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send SMS to {PhoneNumber}", phoneNumber);
            throw;
        }
    }

    private async Task SendNetgsmSmsAsync(string phoneNumber, string message)
    {
        // Telefon numarasını temizle (başındaki 0'ı kaldır, sadece rakamlar)
        var cleanPhone = phoneNumber.Replace(" ", "").Replace("-", "").Replace("(", "").Replace(")", "");
        if (cleanPhone.StartsWith("0"))
        {
            cleanPhone = "90" + cleanPhone.Substring(1);
        }
        else if (!cleanPhone.StartsWith("90"))
        {
            cleanPhone = "90" + cleanPhone;
        }

        var url = $"{_smsSettings.ApiUrl}?" +
                  $"usercode={_smsSettings.Username}&" +
                  $"password={_smsSettings.Password}&" +
                  $"gsmno={cleanPhone}&" +
                  $"message={Uri.EscapeDataString(message)}&" +
                  $"msgheader={_smsSettings.Header}";

        var response = await _httpClient.GetAsync(url);
        var result = await response.Content.ReadAsStringAsync();

        if (result.StartsWith("00") || result.StartsWith("01"))
        {
            _logger.LogInformation("SMS sent successfully to {PhoneNumber}. Response: {Response}", phoneNumber, result);
        }
        else
        {
            _logger.LogError("Failed to send SMS to {PhoneNumber}. Response: {Response}", phoneNumber, result);
            throw new Exception($"SMS sending failed: {result}");
        }
    }

    public async Task SendEmailAsync(string email, string subject, string message)
    {
        if (!_notificationSettings.EnableNotifications)
        {
            _logger.LogInformation("Notifications disabled. Email not sent to {Email}", email);
            return;
        }

        if (_notificationSettings.EmailProvider == "Mock")
        {
            _logger.LogInformation("Mock Email sent to {Email} with subject '{Subject}': {Message}", 
                email, subject, message);
            return;
        }

        try
        {
            // SMTP ile e-posta gönder
            if (_notificationSettings.EmailProvider == "Smtp")
            {
                await SendSmtpEmailAsync(email, subject, message);
            }
            else
            {
                _logger.LogWarning("Unknown email provider: {Provider}", _notificationSettings.EmailProvider);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", email);
            throw;
        }
    }

    private async Task SendSmtpEmailAsync(string toEmail, string subject, string message)
    {
        if (string.IsNullOrEmpty(_smtpSettings.Host) || 
            string.IsNullOrEmpty(_smtpSettings.Username) || 
            string.IsNullOrEmpty(_smtpSettings.Password))
        {
            _logger.LogWarning("SMTP settings not configured. Email not sent to {Email}", toEmail);
            return;
        }

        using var smtpClient = new SmtpClient(_smtpSettings.Host, _smtpSettings.Port)
        {
            EnableSsl = _smtpSettings.EnableSsl,
            Credentials = new NetworkCredential(_smtpSettings.Username, _smtpSettings.Password)
        };

        var mailMessage = new MailMessage
        {
            From = new MailAddress(_smtpSettings.FromEmail, _smtpSettings.FromName),
            Subject = subject,
            Body = BuildEmailBody(message),
            IsBodyHtml = true,
            BodyEncoding = Encoding.UTF8,
            SubjectEncoding = Encoding.UTF8
        };

        mailMessage.To.Add(toEmail);

        await smtpClient.SendMailAsync(mailMessage);
        _logger.LogInformation("Email sent successfully to {Email}", toEmail);
    }

    private string BuildEmailBody(string message)
    {
        return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background-color: #1976d2; color: white; padding: 20px; text-align: center; }}
        .content {{ background-color: #f5f5f5; padding: 20px; margin: 20px 0; }}
        .footer {{ text-align: center; color: #666; font-size: 12px; padding: 20px; }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h2>MTYS - Servis Bildirimi</h2>
        </div>
        <div class='content'>
            <p>{message}</p>
        </div>
        <div class='footer'>
            <p>Bu e-posta MTYS (Mobil Ticaret Yönetim Sistemi) tarafından otomatik olarak gönderilmiştir.</p>
        </div>
    </div>
</body>
</html>";
    }

    public async Task SendStatusNotificationAsync(string servisKayitId, string newStatus, MusteriBilgi customerInfo)
    {
        var message = $"Sayın {customerInfo.AdSoyad},\n\n" +
                     $"Servis kaydınızın durumu '{newStatus}' olarak güncellendi.\n" +
                     $"Servis Kayıt No: {servisKayitId}\n\n" +
                     $"Detaylı bilgi için sistemimize giriş yapabilirsiniz.";
        
        if (!string.IsNullOrEmpty(customerInfo.Telefon))
        {
            await SendSmsAsync(customerInfo.Telefon, message);
        }

        if (!string.IsNullOrEmpty(customerInfo.Email))
        {
            var subject = "Servis Durumu Güncellendi";
            await SendEmailAsync(customerInfo.Email, subject, message);
        }

        _logger.LogInformation("Status notification sent for service record {ServisKayitId} to customer {CustomerName}", 
            servisKayitId, customerInfo.AdSoyad);
    }
}
