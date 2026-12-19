import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService, AdminReservation } from '../../services/admin-api.service';
import { formatDate, formatTime } from '../../shared/format';

interface ReservationView { id: number; salle: string; demandeur: string; date: string; heure: string; motif: string; status: string; }

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reservations.html'
})
export class Reservations implements OnInit {
  private api = inject(AdminApiService);

  reservations: ReservationView[] = [];
  error = '';

  ngOnInit(): void {
    this.api.getReservations().subscribe({
      next: list => this.reservations = list.map(r => this.toView(r)),
      error: () => this.error = 'Impossible de charger les réservations.'
    });
  }

  private toView(r: AdminReservation): ReservationView {
    return {
      id: r.id,
      salle: r.salle?.nom ?? '—',
      demandeur: r.enseignant ? `${r.enseignant.prenom} ${r.enseignant.nom}` : '—',
      date: formatDate(r.dateDebut),
      heure: `${formatTime(r.dateDebut)} - ${formatTime(r.dateFin)}`,
      motif: r.motif,
      status: r.statut
    };
  }

  approuver(r: ReservationView): void {
    this.api.approveReservation(r.id).subscribe({
      next: () => r.status = 'APPROUVEE',
      error: () => this.error = 'Action impossible.'
    });
  }

  rejeter(r: ReservationView): void {
    const commentaire = prompt('Motif du rejet ?') ?? '';
    this.api.rejectReservation(r.id, commentaire).subscribe({
      next: () => r.status = 'REJETEE',
      error: () => this.error = 'Action impossible.'
    });
  }
}
