import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService, User } from '../services/auth';

/**
 * Allows the route only for users having one of `data.roles`.
 * Logged-in users with another role are sent to their own home page.
 */
@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) { }

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!this.auth.isLoggedIn) return this.router.parseUrl('/auth/login');
    const roles = (route.data['roles'] ?? []) as User['roles'];
    if (roles.length === 0 || this.auth.hasRole(...roles)) return true;
    return this.router.parseUrl(this.auth.homeUrl());
  }
}
