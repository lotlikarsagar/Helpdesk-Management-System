using System.Security.Cryptography;
using System.Text;
using HelpDesk.Api.Data;
using HelpDesk.Api.DTOs;
using HelpDesk.Api.Models;
using HelpDesk.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace HelpDesk.Api.Controllers;

[ApiController, Route("api/auth")]
public class AuthController(AppDbContext db, TokenService tokens) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest r)
    {
        if (string.IsNullOrWhiteSpace(r.FullName) || string.IsNullOrWhiteSpace(r.Email) || string.IsNullOrWhiteSpace(r.Password)) return BadRequest("All fields are required.");
        var email = r.Email.Trim().ToLowerInvariant(); if (await db.Users.AnyAsync(x => x.Email == email)) return Conflict("Email already registered.");
        var role = (r.Role ?? "Employee").Trim(); if (role != "Employee" && role != "Customer") role = "Employee";
        var u = new User { FullName = r.FullName.Trim(), Email = email, PasswordHash = Hash(r.Password), Role = role }; db.Users.Add(u); await db.SaveChangesAsync(); return Ok(ToResponse(u));
    }
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest r) { var u = await db.Users.SingleOrDefaultAsync(x => x.Email == r.Email.Trim().ToLowerInvariant()); if (u is null || u.PasswordHash != Hash(r.Password)) return Unauthorized("Invalid email or password."); return Ok(ToResponse(u)); }
    [Authorize(Roles = "Admin")]
    [HttpPost("admin/create-user")]
    public async Task<IActionResult> CreateByAdmin(RegisterRequest r) { var email = r.Email.Trim().ToLowerInvariant(); if (await db.Users.AnyAsync(x => x.Email == email)) return Conflict("Email already registered."); var allowed = new[] { "Employee", "Customer", "Support", "Admin" }; if (!allowed.Contains(r.Role)) return BadRequest("Invalid role."); var u = new User { FullName = r.FullName.Trim(), Email = email, PasswordHash = Hash(r.Password), Role = r.Role }; db.Users.Add(u); await db.SaveChangesAsync(); return Ok(new { u.Id, u.FullName, u.Email, u.Role }); }
    private AuthResponse ToResponse(User u) => new(tokens.CreateToken(u), u.Id, u.FullName, u.Email, u.Role);
    private static string Hash(string v) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(v)));
}
