namespace MTYS.API.Models.Configuration;

public class NotificationSettings
{
    public string SmsProvider { get; set; } = "Mock";
    public string EmailProvider { get; set; } = "Mock";
    public bool EnableNotifications { get; set; } = true;
}
