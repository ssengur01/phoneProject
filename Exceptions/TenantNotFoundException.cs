namespace MTYS.API.Exceptions;

public class TenantNotFoundException : Exception
{
    public TenantNotFoundException() 
        : base("Tenant not found or inactive")
    {
    }

    public TenantNotFoundException(string message) 
        : base(message)
    {
    }

    public TenantNotFoundException(string message, Exception innerException) 
        : base(message, innerException)
    {
    }

    public TenantNotFoundException(string tenantId, bool isInactive = false) 
        : base(isInactive 
            ? $"Tenant with ID '{tenantId}' is inactive" 
            : $"Tenant with ID '{tenantId}' not found")
    {
    }
}
