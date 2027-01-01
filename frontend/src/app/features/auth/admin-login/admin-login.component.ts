import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";

import { AuthService } from "../../../core/services/auth.service";

@Component({
  standalone: true,
  selector: "app-admin-login",
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./admin-login.component.html",
  styleUrl: "./admin-login.component.css",
})
export class AdminLoginComponent {
  email = "";
  password = "";

  error = "";
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  submit(): void {
    this.error = "";

    if (!this.email || !this.password) {
      this.error = "Enter your email and password.";
      return;
    }

    this.loading = true;
    this.authService.login(this.email, this.password).subscribe({
      next: (user) => {
        this.loading = false;
        if (user.role?.toLowerCase() !== "admin") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          this.error = user.role
            ? `This account has the ${user.role} role, not Admin. Ask an administrator to grant Admin access.`
            : "This account does not have admin access. Ask an administrator to grant Admin access.";
          return;
        }
        this.router.navigate(["/admin/dashboard"]);
      },
      error: (error) => {
        this.loading = false;
        if (error.status === 401) {
          this.error = "Invalid email or password.";
        } else if (error.status === 0) {
          this.error = "Cannot connect to API.";
        } else {
          this.error =
            typeof error.error === "string"
              ? error.error
              : "Admin sign in failed.";
        }
      },
    });
  }
}
