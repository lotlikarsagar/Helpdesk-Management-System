import { CommonModule } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../../../core/services/auth.service";

interface Ticket {
  id: number;
  ticketNumber: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdBy: string;
  createdAt: string;
  category?: string;
}

interface DashboardStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
}

@Component({
  standalone: true,
  selector: "app-admin-dashboard",
  imports: [CommonModule, FormsModule],
  templateUrl: "./admin-dashboard.html",
  styleUrl: "./admin-dashboard.css",
})
export class AdminDashboardComponent implements OnInit {
  private readonly api = "https://localhost:61464/api";

  stats: DashboardStats = {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  };
  tickets: Ticket[] = [];
  activeFilter = "All";
  loading = true;
  saving = false;
  error = "";
  actionError = "";
  selectedTicket: Ticket | null = null;
  editStatus = "Open";
  editPriority = "Medium";

  constructor(
    private http: HttpClient,
    public auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  get visibleTickets(): Ticket[] {
    const filtered = this.activeFilter === "All"
      ? this.tickets
      : this.tickets.filter((ticket) => ticket.status === this.activeFilter);
    return filtered.slice(0, 8);
  }

  get openRate(): number {
    return this.stats.total ? Math.round((this.stats.open / this.stats.total) * 100) : 0;
  }

  get priorityCounts(): { label: string; count: number; className: string }[] {
    return ["Critical", "High", "Medium", "Low"].map((priority) => ({
      label: priority,
      count: this.tickets.filter((ticket) => ticket.priority?.toLowerCase() === priority.toLowerCase()).length,
      className: priority.toLowerCase(),
    }));
  }

  refresh(): void {
    this.loading = true;
    this.error = "";

    this.http.get<DashboardStats>(`${this.api}/tickets/dashboard`).subscribe({
      next: (stats) => {
        this.stats = {
          total: Number(stats?.total ?? 0),
          open: Number(stats?.open ?? 0),
          inProgress: Number(stats?.inProgress ?? 0),
          resolved: Number(stats?.resolved ?? 0),
          closed: Number(stats?.closed ?? 0),
        };
      },
      error: () => {
        this.error = "Unable to load dashboard statistics. Please try again.";
      },
    });

    this.http.get<Ticket[]>(`${this.api}/tickets`).subscribe({
      next: (tickets) => {
        this.tickets = Array.isArray(tickets)
          ? [...tickets].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          : [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = this.error || "Unable to load tickets. Please check the API connection and retry.";
      },
    });
  }

  setFilter(filter: string): void {
    this.activeFilter = filter;
  }

  openTicket(ticket: Ticket): void {
    this.selectedTicket = ticket;
    this.editStatus = ticket.status;
    this.editPriority = ticket.priority;
    this.actionError = "";
  }

  closeTicket(): void {
    this.selectedTicket = null;
    this.actionError = "";
  }

  saveTicket(): void {
    if (!this.selectedTicket || this.saving) return;

    this.saving = true;
    this.actionError = "";
    const ticket = this.selectedTicket;
    const body = {
      title: ticket.title,
      description: ticket.description,
      priority: this.editPriority,
      status: this.editStatus,
      category: ticket.category,
    };

    this.http.put(`${this.api}/tickets/${ticket.id}`, body).subscribe({
      next: () => {
        this.saving = false;
        this.selectedTicket = null;
        this.refresh();
      },
      error: () => {
        this.saving = false;
        this.actionError = "Ticket could not be updated. Please try again.";
      },
    });
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, "-");
  }
}
