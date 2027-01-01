import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";

import { AuthService } from "../../../core/services/auth.service";

@Component({
  standalone: true,
  selector: "app-register",
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./register.component.html",
  styleUrl: "./register.component.css",
})
export class RegisterComponent {
  fullName = "";
  email = "";
  password = "";
  confirmPassword = "";

  error = "";
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  submit(): void {
    this.error = "";

    if (
      !this.fullName ||
      !this.email ||
      !this.password ||
      !this.confirmPassword
    ) {
      this.error = "Fill all fields.";
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = "Passwords do not match.";
      return;
    }

    this.loading = true;

    this.authService
      .register({
        fullName: this.fullName,
        email: this.email,
        password: this.password,
        role: "Customer",
      })
      .subscribe({
        next: () => {
          this.loading = false;

          alert("Account created. Please login.");

          this.router.navigate(["/login"]);
        },

        error: (error) => {
          this.loading = false;

          if (error.status === 0) {
            this.error = "Cannot connect to API.";
          } else if (typeof error.error === "string") {
            this.error = error.error;
          } else if (error.error?.message) {
            this.error = error.error.message;
          } else {
            this.error = "Registration failed.";
          }
        },
      });
  }
}
