import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ClubService } from '../../services/club.service';
import { EvenementService } from '../../services/evenement.service';
import { DemandeService } from '../../services/demande.service';
import { Club, Evenement, Demande } from '../../../../core/models';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
  standalone: false
})
export class DashboardComponent implements OnInit {
  clubs: Club[] = [];
  evenements: Evenement[] = [];
  demandes: Demande[] = [];
  loading = true;
  isResponsableClub = false;

  constructor(
    private clubService: ClubService,
    private evenementService: EvenementService,
    private demandeService: DemandeService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.isResponsableClub = this.authService.isResponsableClub;
    this.clubs = [];
    this.evenements = [];
    this.demandes = [];
    this.loadDashboardData();
  }



  private loadDashboardData(): void {
  this.loading = true;
  let completed = 0;
  const done = (name: string) => {
    completed++;
    console.log(`✅ ${name} done. Total completed: ${completed}/3`);
    if (completed === 3) {
      console.log('🏁 All done, setting loading = false');
      this.loading = false;
      this.cdr.detectChanges()
    }
  };

  console.log('🚀 Starting dashboard load...');

  this.clubService.getActiveClubs().subscribe({
    next: (data) => {
      console.log('🏛️ Clubs received:', data);
      this.clubs = data.slice(0, 3);
      done('clubs');
    },
    error: (err) => {
      console.error('❌ Clubs error:', err);
      done('clubs');
    },
    complete: () => console.log('🏛️ Clubs observable completed')
  });

  this.evenementService.getApprovedEvents().subscribe({
    next: (data) => {
      console.log('🎉 Evenements received:', data);
      this.evenements = data.slice(0, 3);
      done('evenements');
    },
    error: (err) => {
      console.error('❌ Evenements error:', err);
      done('evenements');
    },
    complete: () => console.log('🎉 Evenements observable completed')
  });

  this.demandeService.getMyRequests().subscribe({
    next: (data) => {
      console.log('📋 Demandes received:', data);
      this.demandes = data.slice(0, 3);
      done('demandes');
    },
    error: (err) => {
      console.error('❌ Demandes error:', err);
      done('demandes');
    },
    complete: () => console.log('📋 Demandes observable completed')
  });
}

  register(eventId: number): void {
    this.evenementService.registerForEvent(eventId).subscribe({
      next: (msg) => alert(msg),
      error: (err) => alert('Erreur: ' + (err.error?.message || 'Impossible de s\'inscrire'))
    });
  }
  get currentUser() {
  return this.authService.currentUser;
}

logout(): void {
  this.authService.logout();
}
}