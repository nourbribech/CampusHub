import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ClubService } from '../../services/club.service';
import { AuthService } from '../../../../core/services/auth';
import { Club, ClubApplication } from '../../../../core/models';

@Component({
  selector: 'app-mon-club',
  templateUrl: './mon-club.html',
  styleUrls: ['./mon-club.scss'],
  standalone: false
})
export class MonClubComponent implements OnInit {
  club: Club | null = null;
  applications: ClubApplication[] = [];
  loading = true;
  actionLoading: number | null = null; // tracks which application is being processed

  constructor(
    private clubService: ClubService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMyClub();
  }

  private loadMyClub(): void {
    this.clubService.getMyClub().subscribe({
      next: (club) => {
        this.club = club;
        this.loadApplications(club.id);
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private loadApplications(clubId: number): void {
    this.clubService.getApplicationsForMyClub(clubId).subscribe({
      next: (data) => {
        this.applications = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  reviewApplication(applicationId: number, decision: 'accept' | 'reject'): void {
    this.actionLoading = applicationId;
    this.clubService.reviewApplication(applicationId, decision).subscribe({
      next: () => {
        this.actionLoading = null;
        this.loadApplications(this.club!.id); // reload to reflect change
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.actionLoading = null;
        alert('Erreur: ' + (err.error?.message || 'Impossible de traiter la candidature'));
        this.cdr.detectChanges();
      }
    });
  }

  getPendingCount(): number {
    return this.applications.filter(a => a.status === 'PENDING').length;
  }

  getAcceptedCount(): number {
    return this.applications.filter(a => a.status === 'ACCEPTED').length;
  }

  getRejectedCount(): number {
    return this.applications.filter(a => a.status === 'REJECTED').length;
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'ACCEPTED': 'bg-green-100 text-green-700',
      'REJECTED': 'bg-red-100 text-red-700',
      'PENDING':  'bg-yellow-100 text-yellow-700'
    };
    return map[status] ?? '';
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      'ACCEPTED': '✅ Accepté',
      'REJECTED': '❌ Rejeté',
      'PENDING':  '⏳ En attente'
    };
    return map[status] ?? status;
  }
}