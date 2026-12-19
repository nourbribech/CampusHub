import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AdminStats {
  totalUsers: number;
  totalEvents: number;
  pendingEvents: number;
  pendingReservations: number;
  pendingDemandes: number;
  totalClubs: number;
}

export interface AdminUser {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  roles: string[];
  departement?: string;
}

export interface AdminEvent {
  id: number;
  titre: string;
  description?: string;
  dateDebut: string;
  dateFin: string;
  lieu?: string;
  nbParticipantsMax?: number;
  statut: string;
  club?: string;
  organisateur?: AdminUser;
  commentaireAdmin?: string;
}

export interface AdminReservation {
  id: number;
  salle?: { id: number; nom: string };
  enseignant?: AdminUser;
  dateDebut: string;
  dateFin: string;
  motif: string;
  statut: 'EN_ATTENTE' | 'APPROUVEE' | 'REJETEE';
  commentaireAdmin?: string;
}

export interface AdminClub {
  id: number;
  nom: string;
  description?: string;
  categorie?: string;
  responsable?: string;
  nombreMembres?: number;
  statut: 'EN_ATTENTE' | 'ACTIF' | 'SUSPENDU';
}

export interface AdminDemande {
  id: number;
  studentId?: number;
  type: string;
  detail: string;
  statut: 'EN_ATTENTE' | 'APPROUVE' | 'REJETE';
  commentaireAdmin?: string;
  submittedAt?: string;
  createdAt?: string;
}

/** Talks to the Spring Boot AdminController (/api/v1/admin, ADMIN role only). */
@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private http = inject(HttpClient);
  private base = '/api/v1/admin';

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.base}/stats`);
  }

  getUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.base}/users`);
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/users/${id}`);
  }

  getEvents(): Observable<AdminEvent[]> {
    return this.http.get<AdminEvent[]>(`${this.base}/events`);
  }

  getPendingEvents(): Observable<AdminEvent[]> {
    return this.http.get<AdminEvent[]>(`${this.base}/events/pending`);
  }

  approveEvent(id: number): Observable<AdminEvent> {
    return this.http.put<AdminEvent>(`${this.base}/events/${id}/approuver`, {});
  }

  rejectEvent(id: number, commentaire = ''): Observable<AdminEvent> {
    return this.http.put<AdminEvent>(`${this.base}/events/${id}/rejeter`, { commentaire });
  }

  getReservations(): Observable<AdminReservation[]> {
    return this.http.get<AdminReservation[]>(`${this.base}/reservations`);
  }

  approveReservation(id: number): Observable<AdminReservation> {
    return this.http.put<AdminReservation>(`${this.base}/reservations/${id}/approuver`, {});
  }

  rejectReservation(id: number, commentaire = ''): Observable<AdminReservation> {
    return this.http.put<AdminReservation>(`${this.base}/reservations/${id}/rejeter`, { commentaire });
  }

  getClubs(): Observable<AdminClub[]> {
    return this.http.get<AdminClub[]>(`${this.base}/clubs`);
  }

  approveClub(id: number): Observable<AdminClub> {
    return this.http.put<AdminClub>(`${this.base}/clubs/${id}/approuver`, {});
  }

  suspendClub(id: number): Observable<AdminClub> {
    return this.http.put<AdminClub>(`${this.base}/clubs/${id}/suspendre`, {});
  }

  getDemandes(): Observable<AdminDemande[]> {
    return this.http.get<AdminDemande[]>(`${this.base}/demandes`);
  }

  approveDemande(id: number): Observable<AdminDemande> {
    return this.http.put<AdminDemande>(`${this.base}/demandes/${id}/approuver`, {});
  }

  rejectDemande(id: number, commentaire = ''): Observable<AdminDemande> {
    return this.http.put<AdminDemande>(`${this.base}/demandes/${id}/rejeter`, { commentaire });
  }
}
