namespace MTYS.API.Models;

public class ApiError
{
    public int StatusCode { get; set; }
    public required string Message { get; set; }
    public string? Details { get; set; }
    public DateTime Timestamp { get; set; }
    public required string Path { get; set; }
    public Dictionary<string, string[]>? ValidationErrors { get; set; }

    public ApiError()
    {
        Timestamp = DateTime.UtcNow;
    }
}
