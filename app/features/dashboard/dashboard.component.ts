import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { AuthService } from "../../core/services/auth.service";
@Component({
  standalone: true,
  selector: "app-dashboard",
  imports: [CommonModule],
  template: `<div class="head">
      <div>
        <h1>Dashboard</h1>
        <p>Overview of your support activity.</p>
      </div>
      <span class="role">{{ auth.user()?.role }}</span>
    </div>
    <div class="cards">
      <div>
        <small>Total</small><b>{{ data.total }}</b>
      </div>
      <div>
        <small>Open</small><b>{{ data.open }}</b>
      </div>
      <div>
        <small>In Progress</small><b>{{ data.inProgress }}</b>
      </div>
      <div>
        <small>Resolved</small><b>{{ data.resolved }}</b>
      </div>
      <div>
        <small>Closed</small><b>{{ data.closed }}</b>
      </div>
    </div>`,
  styles: [
    `
      .head {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .head h1 {
        margin: 0;
        font-size: 30px;
      }
      .head p {
        color: #64748b;
      }
      .role {
        background: #dbeafe;
        color: #1d4ed8;
        padding: 8px 12px;
        border-radius: 20px;
        font-weight: 700;
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 15px;
        margin-top: 25px;
      }
      .cards div {
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 22px;
      }
      .cards small {
        color: #64748b;
      }
      .cards b {
        display: block;
        font-size: 32px;
        margin-top: 10px;
      }
      @media (max-width: 900px) {
        .cards {
          grid-template-columns: repeat(2, 1fr);
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  data: any = { total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0 };
  constructor(
    private http: HttpClient,
    public auth: AuthService,
  ) {}
  ngOnInit() {
    this.http
      .get("https://localhost:61464/api/tickets/dashboard")
      .subscribe((x) => (this.data = x));
  }
}
