namespace MTYS.API.Exceptions;

public class DuplicateResourceException : Exception
{
    public DuplicateResourceException() 
        : base("Resource already exists")
    {
    }

    public DuplicateResourceException(string message) 
        : base(message)
    {
    }

    public DuplicateResourceException(string message, Exception innerException) 
        : base(message, innerException)
    {
    }

    public DuplicateResourceException(string resourceName, string fieldName, string fieldValue) 
        : base($"{resourceName} with {fieldName} '{fieldValue}' already exists")
    {
    }
}
