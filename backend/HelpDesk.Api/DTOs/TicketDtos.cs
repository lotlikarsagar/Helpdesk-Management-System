namespace HelpDesk.Api.DTOs;
public record CreateTicketRequest(string Title,string Description,string Priority,string Category);
public record UpdateTicketRequest(string Title,string Description,string Priority,string Status,string Category,int? AssignedToId);
public record AddCommentRequest(string Comment);
