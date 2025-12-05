using MTYS.API.Models;

namespace MTYS.API.Services;

public interface INotificationService
{
    Task SendSmsAsync(string phoneNumber, string message);
    Task SendEmailAsync(string email, string subject, string message);
    Task SendStatusNotificationAsync(string servisKayitId, string newStatus, MusteriBilgi customerInfo);
}
