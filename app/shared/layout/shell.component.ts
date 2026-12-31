import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { AuthService } from "../../core/services/auth.service";
@Component({
  standalone: true,
  selector: "app-shell",
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `<div class="shell">
    <aside>
      <div class="brand"><span>HD</span> HelpDesk</div>
      <nav>
        <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a
        ><a routerLink="/tickets" routerLinkActive="active">Tickets</a>
      </nav>
      <div class="bottom">
        <div class="user">
          {{ auth.user()?.fullName }}<small>{{ auth.user()?.role }}</small>
        </div>
        <button (click)="auth.logout()">Logout</button>
      </div>
    </aside>
    <main>
      <header>
        <strong>{{ auth.user()?.role }} Portal</strong
        ><span>{{ auth.user()?.email }}</span>
      </header>
      <section><router-outlet /></section>
    </main>
  </div>`,
  styles: [
    `
      .shell {
        min-height: 100vh;
        background: #f4f7fb;
        display: flex;
        color: #0f172a;
      }
      aside {
        width: 240px;
        background: #0f172a;
        color: #cbd5e1;
        padding: 25px;
        display: flex;
        flex-direction: column;
      }
      .brand {
        font-size: 20px;
        font-weight: 800;
        color: white;
        margin-bottom: 45px;
      }
      .brand span {
        background: #2563eb;
        padding: 8px;
        border-radius: 8px;
        margin-right: 8px;
      }
      .nav {
      }
      nav {
        display: grid;
        gap: 8px;
      }
      nav a {
        padding: 12px;
        border-radius: 8px;
        color: #cbd5e1;
        text-decoration: none;
      }
      nav a.active,
      nav a:hover {
        background: #1e293b;
        color: white;
      }
      .bottom {
        margin-top: auto;
      }
      .user {
        font-weight: 700;
        color: white;
        margin-bottom: 12px;
      }
      .user small {
        display: block;
        color: #94a3b8;
        margin-top: 4px;
      }
      .bottom button {
        width: 100%;
        padding: 10px;
        border: 1px solid #334155;
        background: transparent;
        color: #cbd5e1;
        border-radius: 8px;
      }
      main {
        flex: 1;
      }
      header {
        height: 72px;
        background: white;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 35px;
      }
      header span {
        color: #64748b;
        font-size: 14px;
      }
      section {
        padding: 30px;
      }
      @media (max-width: 700px) {
        aside {
          width: 75px;
          padding: 15px;
        }
        aside .brand {
          font-size: 0;
        }
        aside .brand span {
          font-size: 16px;
        }
        nav a {
          font-size: 0;
        }
        nav a:before {
          content: "•";
          font-size: 20px;
        }
        .bottom .user {
          display: none;
        }
        header {
          padding: 0 15px;
        }
        section {
          padding: 15px;
        }
      }
    `,
  ],
})
export class ShellComponent {
  constructor(public auth: AuthService) {}
}
