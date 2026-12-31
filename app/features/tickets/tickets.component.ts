import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { HttpClient } from "@angular/common/http";

import { AuthService } from "../../core/services/auth.service";

@Component({
  standalone: true,
  selector: "app-tickets",
  imports: [CommonModule, FormsModule],
  template: `
    <!-- =========================
         PAGE HEADER
         ========================= -->

    <div class="top">
      <div>
        <h1>Tickets</h1>

        <p>
          {{ isAdmin ? "Manage all support tickets" : "Your tickets" }}
        </p>
      </div>

      <!-- Customer can create tickets -->
      <button
        *ngIf="!isAdmin"
        class="primary-button"
        (click)="showCreate = true"
      >
        + New Ticket
      </button>
    </div>

    <!-- =========================
         FILTERS
         ========================= -->

    <div class="filters">
      <input
        [(ngModel)]="search"
        (input)="load()"
        placeholder="Search tickets..."
      />

      <select [(ngModel)]="status" (change)="load()">
        <option value="">All statuses</option>

        <option value="Open">Open</option>

        <option value="In Progress">In Progress</option>

        <option value="Resolved">Resolved</option>

        <option value="Closed">Closed</option>
      </select>
    </div>

    <!-- =========================
         TICKETS TABLE
         ========================= -->

    <div class="table">
      <table>
        <thead>
          <tr>
            <th>Ticket</th>

            <th>Title</th>

            <th>Priority</th>

            <th>Status</th>

            <th>Created By</th>

            <th *ngIf="isAdmin">Action</th>

            <th *ngIf="!isAdmin">View</th>
          </tr>
        </thead>

        <tbody>
          <tr *ngFor="let ticket of tickets">
            <td>
              {{ ticket.ticketNumber }}
            </td>

            <td>
              {{ ticket.title }}
            </td>

            <td>
              <span class="badge">
                {{ ticket.priority }}
              </span>
            </td>

            <td>
              <span class="status" [ngClass]="getStatusClass(ticket.status)">
                {{ ticket.status }}
              </span>
            </td>

            <td>
              {{ ticket.createdBy }}
            </td>

            <td>
              <button class="small-button" (click)="open(ticket)">
                {{ isAdmin ? "Manage" : "View" }}
              </button>
            </td>
          </tr>

          <tr *ngIf="!tickets.length">
            <td [attr.colspan]="isAdmin ? 6 : 6" class="empty">
              No tickets found.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- =========================
         CREATE TICKET MODAL
         CUSTOMER
         ========================= -->

    <div class="modal" *ngIf="showCreate">
      <div class="dialog">
        <h2>Create Ticket</h2>

        <label> Title </label>

        <input [(ngModel)]="newTicket.title" placeholder="Enter ticket title" />

        <label> Description </label>

        <textarea
          [(ngModel)]="newTicket.description"
          placeholder="Describe your issue"
        ></textarea>

        <label> Priority </label>

        <select [(ngModel)]="newTicket.priority">
          <option value="Low">Low</option>

          <option value="Medium">Medium</option>

          <option value="High">High</option>

          <option value="Critical">Critical</option>
        </select>

        <label> Category </label>

        <input [(ngModel)]="newTicket.category" placeholder="Category" />

        <div class="actions">
          <button class="secondary-button" (click)="showCreate = false">
            Cancel
          </button>

          <button class="primary-button" (click)="create()">
            Create Ticket
          </button>
        </div>
      </div>
    </div>

    <!-- =========================
         TICKET DETAILS / ADMIN MODAL
         ========================= -->

    <div class="modal" *ngIf="selectedTicket">
      <div class="dialog">
        <h2>
          {{ selectedTicket.ticketNumber }}
        </h2>

        <div class="ticket-info">
          <h3>
            {{ selectedTicket.title }}
          </h3>

          <p>
            {{ selectedTicket.description }}
          </p>
        </div>

        <!-- =========================
             CUSTOMER VIEW
             ========================= -->

        <ng-container *ngIf="!isAdmin">
          <div class="view-field">
            <label> Status </label>

            <span
              class="status"
              [ngClass]="getStatusClass(selectedTicket.status)"
            >
              {{ selectedTicket.status }}
            </span>
          </div>

          <div class="view-field">
            <label> Priority </label>

            <span class="badge">
              {{ selectedTicket.priority }}
            </span>
          </div>

          <div class="view-field">
            <label> Created </label>

            <span>
              {{ selectedTicket.createdAt | date: "medium" }}
            </span>
          </div>

          <div class="actions">
            <button class="secondary-button" (click)="selectedTicket = null">
              Close
            </button>
          </div>
        </ng-container>

        <!-- =========================
             ADMIN VIEW
             ========================= -->

        <ng-container *ngIf="isAdmin">
          <label> Status </label>

          <select [(ngModel)]="editStatus">
            <option value="Open">Open</option>

            <option value="In Progress">In Progress</option>

            <option value="Resolved">Resolved</option>

            <option value="Closed">Closed</option>
          </select>

          <label> Priority </label>

          <select [(ngModel)]="editPriority">
            <option value="Low">Low</option>

            <option value="Medium">Medium</option>

            <option value="High">High</option>

            <option value="Critical">Critical</option>
          </select>

          <div class="actions">
            <button class="secondary-button" (click)="selectedTicket = null">
              Cancel
            </button>

            <button class="primary-button" (click)="update()">
              Save Changes
            </button>
          </div>

          <!-- Resolve button -->

          <button
            *ngIf="editStatus !== 'Resolved' && editStatus !== 'Closed'"
            class="resolve-button"
            (click)="resolveTicket()"
          >
            ✓ Resolve Ticket
          </button>

          <!-- Close button -->

          <button
            *ngIf="editStatus === 'Resolved'"
            class="close-ticket-button"
            (click)="closeTicket()"
          >
            ✓ Close Ticket
          </button>
        </ng-container>
      </div>
    </div>
  `,

  styles: [
    `
      /* =========================
       PAGE
       ========================= */

      .top {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .top h1 {
        margin: 0;
        color: #14213d;
      }

      .top p {
        margin-top: 6px;
        color: #64748b;
      }

      /* =========================
       BUTTONS
       ========================= */

      .primary-button {
        background: #2563eb;
        color: white;

        border: 0;
        border-radius: 8px;

        padding: 10px 16px;

        font-weight: 600;

        cursor: pointer;
      }

      .primary-button:hover {
        background: #1d4ed8;
      }

      .secondary-button {
        background: #e2e8f0;
        color: #0f172a;

        border: 0;
        border-radius: 8px;

        padding: 10px 16px;

        cursor: pointer;
      }

      .small-button {
        background: white;

        border: 1px solid #cbd5e1;

        border-radius: 6px;

        padding: 6px 12px;

        cursor: pointer;
      }

      .resolve-button {
        width: 100%;

        background: #16a34a;
        color: white;

        border: 0;
        border-radius: 8px;

        padding: 12px;

        font-weight: 600;

        cursor: pointer;
      }

      .resolve-button:hover {
        background: #15803d;
      }

      .close-ticket-button {
        width: 100%;

        background: #475569;
        color: white;

        border: 0;
        border-radius: 8px;

        padding: 12px;

        font-weight: 600;

        cursor: pointer;
      }

      /* =========================
       FILTERS
       ========================= */

      .filters {
        display: flex;

        gap: 10px;

        margin: 25px 0;
      }

      .filters input {
        flex: 1;
      }

      .filters input,
      .filters select {
        border: 1px solid #cbd5e1;

        border-radius: 8px;

        padding: 11px;

        background: white;
      }

      /* =========================
       TABLE
       ========================= */

      .table {
        background: white;

        border: 1px solid #e2e8f0;

        border-radius: 14px;

        overflow: auto;
      }

      table {
        width: 100%;

        border-collapse: collapse;
      }

      th,
      td {
        text-align: left;

        padding: 14px;

        border-bottom: 1px solid #e2e8f0;

        white-space: nowrap;
      }

      th {
        font-size: 13px;

        color: #64748b;
      }

      /* =========================
       BADGES
       ========================= */

      .badge,
      .status {
        display: inline-block;

        padding: 5px 9px;

        border-radius: 15px;

        background: #f1f5f9;

        font-size: 12px;
      }

      .status-open {
        background: #dbeafe;

        color: #1d4ed8;
      }

      .status-progress {
        background: #fef3c7;

        color: #92400e;
      }

      .status-resolved {
        background: #dcfce7;

        color: #166534;
      }

      .status-closed {
        background: #e2e8f0;

        color: #475569;
      }

      /* =========================
       EMPTY
       ========================= */

      .empty {
        text-align: center;

        color: #64748b;

        padding: 35px;
      }

      /* =========================
       MODAL
       ========================= */

      .modal {
        position: fixed;

        inset: 0;

        background: rgba(15, 23, 42, 0.5);

        display: flex;

        align-items: center;

        justify-content: center;

        z-index: 1000;
      }

      .dialog {
        background: white;

        width: min(520px, 90vw);

        max-height: 90vh;

        overflow-y: auto;

        padding: 25px;

        border-radius: 15px;

        display: grid;

        gap: 14px;
      }

      .dialog h2 {
        margin: 0;

        color: #14213d;
      }

      .dialog h3 {
        margin-bottom: 8px;
      }

      .dialog input,
      .dialog textarea,
      .dialog select {
        width: 100%;

        box-sizing: border-box;

        border: 1px solid #cbd5e1;

        border-radius: 8px;

        padding: 11px;

        font-family: inherit;
      }

      .dialog textarea {
        min-height: 120px;

        resize: vertical;
      }

      .dialog label {
        font-size: 14px;

        font-weight: 600;

        color: #334155;
      }

      /* =========================
       TICKET INFO
       ========================= */

      .ticket-info {
        padding: 15px;

        background: #f8fafc;

        border-radius: 10px;
      }

      .ticket-info p {
        color: #64748b;

        line-height: 1.6;
      }

      .view-field {
        display: flex;

        justify-content: space-between;

        align-items: center;

        padding: 10px 0;
      }

      /* =========================
       ACTIONS
       ========================= */

      .actions {
        display: flex;

        justify-content: flex-end;

        gap: 10px;

        margin-top: 10px;
      }

      /* =========================
       MOBILE
       ========================= */

      @media (max-width: 768px) {
        .top {
          align-items: flex-start;

          gap: 15px;
        }

        .filters {
          flex-direction: column;
        }

        .table {
          overflow-x: auto;
        }
      }
    `,
  ],
})
export class TicketsComponent implements OnInit {
  tickets: any[] = [];

  search = "";

  status = "";

  showCreate = false;

  selectedTicket: any = null;

  editStatus = "Open";

  editPriority = "Medium";

  api = "https://localhost:61464/api";

  newTicket: any = {
    title: "",
    description: "",
    priority: "Medium",
    category: "General",
  };

  constructor(
    private http: HttpClient,
    public auth: AuthService,
  ) {}

  /* =========================
     ROLE
     ========================= */

  get isAdmin(): boolean {
    return this.auth.hasRole("Admin");
  }

  /* =========================
     INITIAL LOAD
     ========================= */

  ngOnInit(): void {
    this.load();
  }

  /* =========================
     LOAD TICKETS
     ========================= */

  load(): void {
    this.http
      .get<any[]>(`${this.api}/tickets`, {
        params: {
          search: this.search,
          status: this.status,
        },
      })
      .subscribe({
        next: (tickets) => {
          this.tickets = tickets;
        },

        error: (error) => {
          console.error("Unable to load tickets:", error);
        },
      });
  }

  /* =========================
     OPEN TICKET
     ========================= */

  open(ticket: any): void {
    this.selectedTicket = ticket;

    this.editStatus = ticket.status;

    this.editPriority = ticket.priority;
  }

  /* =========================
     CREATE TICKET
     ========================= */

  create(): void {
    if (!this.newTicket.title || !this.newTicket.description) {
      return;
    }

    this.http.post(`${this.api}/tickets`, this.newTicket).subscribe({
      next: () => {
        this.showCreate = false;

        this.newTicket = {
          title: "",
          description: "",
          priority: "Medium",
          category: "General",
        };

        this.load();
      },

      error: (error) => {
        console.error("Unable to create ticket:", error);
      },
    });
  }

  /* =========================
     UPDATE TICKET
     ADMIN ONLY
     ========================= */

  update(): void {
    if (!this.selectedTicket || !this.isAdmin) {
      return;
    }

    const body = {
      title: this.selectedTicket.title,

      description: this.selectedTicket.description,

      priority: this.editPriority,

      status: this.editStatus,

      category: this.selectedTicket.category,
    };

    this.http
      .put(`${this.api}/tickets/${this.selectedTicket.id}`, body)
      .subscribe({
        next: () => {
          this.selectedTicket = null;

          this.load();
        },

        error: (error) => {
          console.error("Unable to update ticket:", error);
        },
      });
  }

  /* =========================
     RESOLVE TICKET
     ========================= */

  resolveTicket(): void {
    if (!this.selectedTicket || !this.isAdmin) {
      return;
    }

    this.editStatus = "Resolved";

    this.update();
  }

  /* =========================
     CLOSE TICKET
     ========================= */

  closeTicket(): void {
    if (!this.selectedTicket || !this.isAdmin) {
      return;
    }

    this.editStatus = "Closed";

    this.update();
  }

  /* =========================
     STATUS CSS
     ========================= */

  getStatusClass(status: string): string {
    switch (status) {
      case "Open":
        return "status-open";

      case "In Progress":
        return "status-progress";

      case "Resolved":
        return "status-resolved";

      case "Closed":
        return "status-closed";

      default:
        return "";
    }
  }
}
