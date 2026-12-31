import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";
export const authGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  if (a.loggedIn()) return true;
  return inject(Router).createUrlTree(["/login"]);
};
export const roleGuard =
  (roles: string[]): CanActivateFn =>
  () => {
    const a = inject(AuthService);
    if (a.loggedIn() && a.hasRole(...roles)) return true;
    return inject(Router).createUrlTree(["/dashboard"]);
  };
