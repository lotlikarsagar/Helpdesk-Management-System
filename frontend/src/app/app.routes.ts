import { Routes } from "@angular/router";

import { LoginComponent } from "./features/auth/login/login.component";
import { RegisterComponent } from "./features/auth/register/register.component";
import { AdminLoginComponent } from "./features/auth/admin-login/admin-login.component";
import { AdminDashboardComponent } from "./features/dashboard/admin-dashboard/admin-dashboard";

import { ShellComponent } from "./shared/layout/shell.component";
import { DashboardComponent } from "./features/dashboard/dashboard.component";
import { TicketsComponent } from "./features/tickets/tickets.component";

import { authGuard, roleGuard } from "./core/guards/auth.guard";

export const routes: Routes = [
  // Default
  {
    path: "",
    redirectTo: "login",
    pathMatch: "full",
  },

  // Customer Login
  {
    path: "login",
    component: LoginComponent,
  },

  // Customer Registration
  {
    path: "register",
    component: RegisterComponent,
  },

  // Admin Login
  {
    path: "admin-login",
    component: AdminLoginComponent,
  },

  // Admin dashboard
  {
    path: "admin/dashboard",
    component: AdminDashboardComponent,
    canActivate: [roleGuard(["Admin"])],
  },

  // Protected Customer Area
  {
    path: "",
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: "dashboard",
        component: DashboardComponent,
      },

      {
        path: "tickets",
        component: TicketsComponent,
      },
    ],
  },

  // Unknown URL
  {
    path: "**",
    redirectTo: "login",
  },
];
