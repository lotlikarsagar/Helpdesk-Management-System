using System.Security.Claims;
using HelpDesk.Api.Data;
using HelpDesk.Api.DTOs;
using HelpDesk.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace HelpDesk.Api.Controllers;

[ApiController, Authorize, Route("api/tickets")]
public class TicketsController(AppDbContext db) : ControllerBase
{
    int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!); string Role => User.FindFirstValue(ClaimTypes.Role)!; bool Admin => Role == "Admin"; bool Support => Role == "Support";
    [HttpGet]
    public async Task<IActionResult> GetAll(string? status, string? priority, string? search) { var q = db.Tickets.AsNoTracking().Include(x => x.CreatedBy).Include(x => x.AssignedTo).AsQueryable(); if (!Admin) { if (Support) q = q.Where(x => x.AssignedToId == UserId); else q = q.Where(x => x.CreatedById == UserId); } if (!string.IsNullOrWhiteSpace(status)) q = q.Where(x => x.Status == status); if (!string.IsNullOrWhiteSpace(priority)) q = q.Where(x => x.Priority == priority); if (!string.IsNullOrWhiteSpace(search)) q = q.Where(x => x.Title.Contains(search) || x.TicketNumber.Contains(search)); return Ok(await q.OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.TicketNumber, x.Title, x.Description, x.Priority, x.Status, x.Category, x.CreatedAt, x.UpdatedAt, CreatedBy = x.CreatedBy!.FullName, AssignedTo = x.AssignedTo == null ? null : x.AssignedTo.FullName, x.CreatedById, x.AssignedToId }).ToListAsync()); }
    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) { var t = await db.Tickets.Include(x => x.CreatedBy).Include(x => x.AssignedTo).Include(x => x.Comments).ThenInclude(x => x.User).FirstOrDefaultAsync(x => x.Id == id); if (t is null) return NotFound(); if (!Admin && ((Support && t.AssignedToId != UserId) || (!Support && t.CreatedById != UserId))) return Forbid(); return Ok(t); }
    [HttpPost] public async Task<IActionResult> Create(CreateTicketRequest r) { var t = new Ticket { TicketNumber = $"HD-{DateTime.UtcNow:yyyyMMddHHmmssfff}", Title = r.Title.Trim(), Description = r.Description.Trim(), Priority = r.Priority, Category = r.Category, CreatedById = UserId }; db.Tickets.Add(t); await db.SaveChangesAsync(); return CreatedAtAction(nameof(Get), new { id = t.Id }, t); }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, UpdateTicketRequest r) { var t = await db.Tickets.FindAsync(id); if (t is null) return NotFound(); if (!Admin && ((Support && t.AssignedToId != UserId) || (!Support && t.CreatedById != UserId))) return Forbid(); if (!Admin && r.AssignedToId != t.AssignedToId) return Forbid(); t.Title = r.Title.Trim(); t.Description = r.Description.Trim(); t.Priority = r.Priority; t.Status = r.Status; t.Category = r.Category; if (Admin) t.AssignedToId = r.AssignedToId; t.UpdatedAt = DateTime.UtcNow; await db.SaveChangesAsync(); return NoContent(); }
    [HttpPost("{id:int}/comments")] public async Task<IActionResult> Comment(int id, AddCommentRequest r) { var t = await db.Tickets.FindAsync(id); if (t is null) return NotFound(); if (!Admin && ((Support && t.AssignedToId != UserId) || (!Support && t.CreatedById != UserId))) return Forbid(); db.TicketComments.Add(new TicketComment { TicketId = id, UserId = UserId, Comment = r.Comment.Trim() }); await db.SaveChangesAsync(); return Ok(); }
    [Authorize(Roles = "Admin")][HttpGet("users")] public async Task<IActionResult> Users() => Ok(await db.Users.AsNoTracking().Where(x => x.Role == "Support").Select(x => new { x.Id, x.FullName, x.Email, x.Role }).ToListAsync());
    [HttpGet("dashboard")] public async Task<IActionResult> Dashboard() { var q = db.Tickets.AsNoTracking(); if (!Admin) { if (Support) q = q.Where(x => x.AssignedToId == UserId); else q = q.Where(x => x.CreatedById == UserId); } return Ok(new { total = await q.CountAsync(), open = await q.CountAsync(x => x.Status == "Open"), inProgress = await q.CountAsync(x => x.Status == "In Progress"), resolved = await q.CountAsync(x => x.Status == "Resolved"), closed = await q.CountAsync(x => x.Status == "Closed") }); }
}
