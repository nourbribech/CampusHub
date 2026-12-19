import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Evenement, EventRegistration } from '../../../core/models/evenement';

@Injectable({
  providedIn: 'root'
})
export class EvenementService {
  private apiUrl = '/api/v1/events';   // matches your backend

  constructor(private http: HttpClient) {}

  getApprovedEvents(): Observable<Evenement[]> {
  return this.http.get<Evenement[]>(`${this.apiUrl}/approved`);
}

  registerForEvent(eventId: number): Observable<string> {
  return this.http.post(`${this.apiUrl}/${eventId}/register`, {}, { responseType: 'text' });
}

  getMyRegistrations(): Observable<Evenement[]> {
  return this.http.get<Evenement[]>(`${this.apiUrl}/my-registrations`);
}
  isOpen(e: Evenement): boolean {
  return e.statut === 'OUVERT';
}

isFull(e: Evenement): boolean {
  return e.statut === 'PLEIN';
}
unregisterFromEvent(eventId: number): Observable<string> {
  return this.http.delete(`${this.apiUrl}/${eventId}/register`, { responseType: 'text' });
}
submitEvent(form: {
  titre: string;
  description: string;
  lieu: string;
  dateDebut: string;
  dateFin: string;
  nbParticipantsMax: number;
}): Observable<any> {
  const params = new HttpParams()
    .set('titre', form.titre)
    .set('description', form.description)
    .set('lieu', form.lieu)
    .set('dateDebut', form.dateDebut + ':00')
    .set('dateFin', form.dateFin + ':00')
    .set('nbParticipantsMax', form.nbParticipantsMax.toString());

  return this.http.post(`${this.apiUrl}/submit`, null, { params });
}
getMesEvenements(): Observable<Evenement[]> {
  return this.http.get<Evenement[]>(`${this.apiUrl}/mes-evenements`);
}

deleteEvenement(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${id}`);
}

annulerEvenement(id: number): Observable<string> {
  return this.http.patch(`${this.apiUrl}/${id}/annuler`, {}, { responseType: 'text' });
}
}