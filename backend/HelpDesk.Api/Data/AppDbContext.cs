using HelpDesk.Api.Models;
using Microsoft.EntityFrameworkCore;
namespace HelpDesk.Api.Data;
public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options) {
  public DbSet<User> Users => Set<User>(); public DbSet<Ticket> Tickets => Set<Ticket>(); public DbSet<TicketComment> TicketComments => Set<TicketComment>();
  protected override void OnModelCreating(ModelBuilder b) {
    b.Entity<User>().HasIndex(x=>x.Email).IsUnique(); b.Entity<Ticket>().HasIndex(x=>x.TicketNumber).IsUnique();
    b.Entity<Ticket>().HasOne(x=>x.CreatedBy).WithMany(x=>x.CreatedTickets).HasForeignKey(x=>x.CreatedById).OnDelete(DeleteBehavior.Restrict);
    b.Entity<Ticket>().HasOne(x=>x.AssignedTo).WithMany(x=>x.AssignedTickets).HasForeignKey(x=>x.AssignedToId).OnDelete(DeleteBehavior.SetNull);
    b.Entity<TicketComment>().HasOne(x=>x.User).WithMany().HasForeignKey(x=>x.UserId).OnDelete(DeleteBehavior.Restrict);
  }
}
