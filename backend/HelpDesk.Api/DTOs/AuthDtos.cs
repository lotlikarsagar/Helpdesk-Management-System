namespace HelpDesk.Api.DTOs;
public record LoginRequest(string Email, string Password);
public record RegisterRequest(string FullName, string Email, string Password, string Role);
public record AuthResponse(string Token, int UserId, string FullName, string Email, string Role);
