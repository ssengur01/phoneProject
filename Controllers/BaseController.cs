using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MTYS.API.Models;
using System.Security.Claims;

namespace MTYS.API.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public abstract class BaseController : ControllerBase
{
    protected string? GetTenantId()
    {
        return HttpContext.Items["TenantId"]?.ToString();
    }

    protected Tenant? GetTenant()
    {
        return HttpContext.Items["Tenant"] as Tenant;
    }

    protected string? GetUserId()
    {
        return User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    }

    protected string? GetUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value;
    }
}
