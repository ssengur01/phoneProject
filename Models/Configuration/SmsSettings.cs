namespace MTYS.API.Models.Configuration;

public class SmsSettings
{
    public string Provider { get; set; } = string.Empty;
    public string ApiUrl { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Header { get; set; } = string.Empty;
}
