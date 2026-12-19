import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { EvenementService } from '../../services/evenement.service';
import { Evenement, EventRegistration } from '../../../../core/models';

@Component({
  selector: 'app-evenements',
  templateUrl: './evenements.html',
  styleUrls: ['./evenements.scss'],
  standalone: false
})
export class EvenementsComponent implements OnInit {
  evenements: Evenement[] = [];
  myRegistrations: Evenement[] = []; // ← was Evenement[], should be EventRegistration[]
  loading = true;

  constructor(
    private evenementService: EvenementService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadEvenements();
    this.loadMyRegistrations();
  }

  private loadEvenements(): void {
    this.evenementService.getApprovedEvents().subscribe({
      next: (data) => {
        this.evenements = data;
      },
      error: (err) => {
        console.error(err);
        this.loading = false; // ← ensure loading stops on error too
        this.cdr.detectChanges();
      },
      complete: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private loadMyRegistrations(): void {
  this.evenementService.getMyRegistrations().subscribe({
    next: (data) => {
      this.myRegistrations = data; // Evenement[]
      this.cdr.detectChanges();
    },
    error: (err) => console.error(err)
  });
}

  register(eventId: number): void {
    this.evenementService.registerForEvent(eventId).subscribe({
      next: (msg) => {
        alert(msg);
        this.loadEvenements();     // ← reload events too so registeredCount updates
        this.loadMyRegistrations();
      },
      error: (err) => alert('Erreur: ' + (err.error?.message || "Impossible de s'inscrire"))
    });
  }

  isRegistered(eventId: number): boolean {
  return this.myRegistrations.some(e => e.id === eventId);
}

  isFull(event: Evenement): boolean {
    return (event.registeredCount || 0) >= event.nbParticipantsMax; // ← was always false
  }

  getTotalPlacesRestantes(): number {
    return this.evenements.reduce(
      (sum, e) => sum + (e.nbParticipantsMax - (e.registeredCount || 0)), 0
    );
  }

  getCapacityPercent(event: Evenement): number {
    if (!event.nbParticipantsMax) return 0;
    return Math.round(((event.registeredCount || 0) / event.nbParticipantsMax) * 100);
  }

  getCapacityBarClass(event: Evenement): string {
    const pct = this.getCapacityPercent(event);
    if (pct >= 90) return 'bg-red-500';
    if (pct >= 60) return 'bg-yellow-500';
    return 'bg-green-500';
  }
  unregister(eventId: number): void {
  if (!confirm('Confirmer la désinscription ?')) return;
  this.evenementService.unregisterFromEvent(eventId).subscribe({
    next: (msg) => {
      alert(msg);
      this.loadEvenements();
      this.loadMyRegistrations();
    },
    error: (err) => alert('Erreur: ' + (err.error?.message || 'Impossible de se désinscrire'))
  });
}
}