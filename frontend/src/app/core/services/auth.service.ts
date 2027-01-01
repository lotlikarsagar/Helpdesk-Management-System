import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";
import { Router } from "@angular/router";
export interface AuthResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
  role: string;
}
@Injectable({ providedIn: "root" })
export class AuthService {
  private api = "https://localhost:61464/api";
  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.api}/auth/login`, { email, password })
      .pipe(
        tap((r) => {
          localStorage.setItem("token", r.token);
          localStorage.setItem("user", JSON.stringify(r));
        }),
      );
  }
  register(data: any) {
    return this.http.post(`${this.api}/auth/register`, data);
  }
  logout() {
    localStorage.clear();
    this.router.navigate(["/login"]);
  }
  token() {
    return localStorage.getItem("token");
  }
  user(): AuthResponse | null {
    const x = localStorage.getItem("user");
    return x ? JSON.parse(x) : null;
  }
  loggedIn() {
    return !!this.token();
  }
  hasRole(...roles: string[]) {
    const u = this.user();
    return !!u && roles.some((role) => role.toLowerCase() === u.role.toLowerCase());
  }
}
