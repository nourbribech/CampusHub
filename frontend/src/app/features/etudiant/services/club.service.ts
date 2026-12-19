import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Club, ClubApplication } from '../../../core/models';

@Injectable({
  providedIn: 'root'
})
export class ClubService {
  private apiUrl = '/api/v1/clubs';

  constructor(private http: HttpClient) {}

  // Student features
  getActiveClubs(): Observable<Club[]> {
    return this.http.get<Club[]>(`${this.apiUrl}/active`);
  }

  getClub(id: number): Observable<Club> {
    return this.http.get<Club>(`${this.apiUrl}/${id}`);
  }

  applyToClub(clubId: number, motivation: string): Observable<string> {
  return this.http.post(
    `${this.apiUrl}/${clubId}/apply`,
    { motivation },
    { responseType: 'text' }  // ✅ backend returns plain string
  );
}

  getMyApplications(): Observable<ClubApplication[]> {
    return this.http.get<ClubApplication[]>(`${this.apiUrl}/my-applications`);
  }

  // Club head features (if you want to show them later)
  getApplicationsForMyClub(clubId: number): Observable<ClubApplication[]> {
    return this.http.get<ClubApplication[]>(`${this.apiUrl}/${clubId}/applications`);
  }
  withdrawApplication(clubId: number): Observable<string> {
  return this.http.delete(
    `${this.apiUrl}/${clubId}/apply`,
    { responseType: 'text' }
  );
}
getMyClub(): Observable<Club> {
  return this.http.get<Club>(`${this.apiUrl}/my-club`);
}

reviewApplication(applicationId: number, decision: string): Observable<ClubApplication> {
  return this.http.patch<ClubApplication>(
    `${this.apiUrl}/applications/${applicationId}?decision=${decision}`, {}
  );
}
}