import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";

import { AuthService } from "../../../core/services/auth.service";

@Component({
  standalone: true,
  selector: "app-login",
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./login.component.html",
  styleUrl: "./login.component.css",
})
export class LoginComponent {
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
      this.error = "Enter email and password.";
      return;
    }

    this.loading = true;

    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(["/dashboard"]);
      },

      error: (error) => {
        this.loading = false;

        if (error.status === 401) {
          this.error = "Invalid email or password.";
        } else if (error.status === 0) {
          this.error = "Cannot connect to API.";
        } else {
          this.error = error.error || "Login failed.";
        }
      },
    });
  }
}
