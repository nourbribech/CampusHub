import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TeacherRequest {
  id: number;
  type: string;
  detail: string;
  statut: 'EN_ATTENTE' | 'APPROUVE' | 'REJETE';
  commentaireAdmin?: string;
  submittedAt?: string;
}

export interface TeacherEvent {
  id?: number;
  titre: string;
  description?: string;
  dateDebut: string;
  dateFin: string;
  lieu?: string;
  nbParticipantsMax?: number | null;
  statut?: string;
  imageUrl?: string;
  organisateur?: { id: number; nom?: string; prenom?: string };
}

/** Administrative requests (/api/v1/requests) and events (/api/v1/evenements) for teachers. */
@Injectable({ providedIn: 'root' })
export class EnseignantApiService {
  private http = inject(HttpClient);

  myRequests(): Observable<TeacherRequest[]> {
    return this.http.get<TeacherRequest[]>('/api/v1/requests/my');
  }

  submitRequest(type: string, message: string): Observable<TeacherRequest> {
    return this.http.post<TeacherRequest>('/api/v1/requests', { type, message });
  }

  upcomingEvents(): Observable<TeacherEvent[]> {
    return this.http.get<TeacherEvent[]>('/api/v1/evenements/a-venir');
  }

  myEvents(): Observable<TeacherEvent[]> {
    return this.http.get<TeacherEvent[]>('/api/v1/evenements/mine');
  }

  createEvent(e: TeacherEvent): Observable<TeacherEvent> {
    return this.http.post<TeacherEvent>('/api/v1/evenements', e);
  }

  cancelEvent(e: TeacherEvent): Observable<TeacherEvent> {
    return this.http.put<TeacherEvent>(`/api/v1/evenements/${e.id}`, { ...e, statut: 'ANNULE' });
  }

  deleteEvent(id: number): Observable<void> {
    return this.http.delete<void>(`/api/v1/evenements/${id}`);
  }
}
