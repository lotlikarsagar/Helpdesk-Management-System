using System.IdentityModel.Tokens.Jwt; using System.Security.Claims; using System.Text; using HelpDesk.Api.Models; using Microsoft.IdentityModel.Tokens;
namespace HelpDesk.Api.Services;
public class TokenService(IConfiguration configuration) {
 public string CreateToken(User user) { var key=configuration["Jwt:Key"]!; var claims=new[]{new Claim(ClaimTypes.NameIdentifier,user.Id.ToString()),new Claim(ClaimTypes.Name,user.FullName),new Claim(ClaimTypes.Email,user.Email),new Claim(ClaimTypes.Role,user.Role)}; var cred=new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),SecurityAlgorithms.HmacSha256); var token=new JwtSecurityToken(configuration["Jwt:Issuer"],configuration["Jwt:Audience"],claims,expires:DateTime.UtcNow.AddMinutes(double.Parse(configuration["Jwt:ExpiresMinutes"]??"120")),signingCredentials:cred); return new JwtSecurityTokenHandler().WriteToken(token); }
}
