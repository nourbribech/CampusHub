import { Injectable, PLATFORM_ID, Inject, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  roles: ('ETUDIANT' | 'ENSEIGNANT' | 'RESPONSABLE_CLUB' | 'ADMIN')[];
  departement?: string;
  telephone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  departement?: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = '/api/v1/auth';
  private isBrowser: boolean;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      const stored = localStorage.getItem('campushub_user');
      if (stored) this.currentUserSubject.next(JSON.parse(stored));
    }
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get isLoggedIn(): boolean {
    return !!this.currentUser;
  }

  get isAdmin(): boolean {
    return this.currentUser?.roles.includes('ADMIN') ?? false;
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => this.storeSession(response))
    );
  }

  /** Self sign-up: the backend always creates a student account and logs it in. */
  register(data: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/register`, data).pipe(
      tap(response => this.storeSession(response))
    );
  }

  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, password: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/reset-password`, { token, password });
  }

  /** Keeps the stored user in sync after a profile edit. */
  updateStoredUser(changes: Partial<User>): void {
    const current = this.currentUser;
    if (!current) return;
    const updated = { ...current, ...changes };
    if (this.isBrowser) localStorage.setItem('campushub_user', JSON.stringify(updated));
    this.currentUserSubject.next(updated);
  }

  hasRole(...roles: User['roles'][number][]): boolean {
    return roles.some(r => this.currentUser?.roles.includes(r));
  }

  /** Home page for the logged-in user, by role. */
  homeUrl(): string {
    if (this.hasRole('ADMIN')) return '/admin/dashboard';
    if (this.hasRole('ENSEIGNANT')) return '/enseignant/dashboard';
    return '/etudiant/dashboard';
  }

  private storeSession(response: LoginResponse): void {
    if (this.isBrowser) {
      localStorage.setItem('campushub_user', JSON.stringify(response.user));
      localStorage.setItem('campushub_token', response.token);
    }
    this.currentUserSubject.next(response.user);
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem('campushub_user');
      localStorage.removeItem('campushub_token');
    }
    this.currentUserSubject.next(null);
    // Use window.location to avoid Router circular dependency
    if (this.isBrowser) {
      window.location.href = '/auth/login';
    }
  }

  getToken(): string | null {
    return this.isBrowser ? localStorage.getItem('campushub_token') : null;
  }
  get isResponsableClub(): boolean {
  return this.currentUser?.roles.includes('RESPONSABLE_CLUB') ?? false;
}
}