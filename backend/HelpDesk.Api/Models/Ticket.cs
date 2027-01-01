namespace HelpDesk.Api.Models;
public class Ticket {
  public int Id { get; set; }
  public string TicketNumber { get; set; } = "";
  public string Title { get; set; } = "";
  public string Description { get; set; } = "";
  public string Priority { get; set; } = "Medium";
  public string Status { get; set; } = "Open";
  public string Category { get; set; } = "General";
  public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
  public DateTime? UpdatedAt { get; set; }
  public int CreatedById { get; set; }
  public User? CreatedBy { get; set; }
  public int? AssignedToId { get; set; }
  public User? AssignedTo { get; set; }
  public ICollection<TicketComment> Comments { get; set; } = new List<TicketComment>();
}
