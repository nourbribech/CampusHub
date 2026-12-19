import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Profile {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  roles: string[];
  departement?: string;
  telephone?: string;
  createdAt?: string;
}

export interface AppNotification {
  id: number;
  titre: string;
  message: string;
  cible: 'TOUS' | 'ETUDIANTS' | 'ENSEIGNANTS' | 'CLUBS';
  destinataires: number;
  createdAt: string;
}

/** Endpoints shared by every role: /api/v1/profile and /api/v1/notifications. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);

  get(): Observable<Profile> {
    return this.http.get<Profile>('/api/v1/profile');
  }

  update(changes: Partial<Pick<Profile, 'nom' | 'prenom' | 'telephone' | 'departement'>>): Observable<Profile> {
    return this.http.put<Profile>('/api/v1/profile', changes);
  }

  changePassword(current: string, next: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>('/api/v1/profile/password', { current, new: next });
  }

  notifications(): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>('/api/v1/notifications');
  }
}
