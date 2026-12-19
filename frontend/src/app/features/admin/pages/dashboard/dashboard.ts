import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../services/admin-api.service';
import { formatDate } from '../../shared/format';

interface PendingEventView { id: number; titre: string; club: string; date: string; }

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html'
})
export class Dashboard implements OnInit {
  private api = inject(AdminApiService);

  kpis = [
    { label: 'Utilisateurs', value: '—', icon: '👥', color: 'bg-blue-50 text-blue-600' },
    { label: 'Événements', value: '—', icon: '📅', color: 'bg-green-50 text-green-600' },
    { label: 'Demandes en attente', value: '—', icon: '📋', color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Réservations en attente', value: '—', icon: '🏫', color: 'bg-purple-50 text-purple-600' },
  ];

  pendingEvents: PendingEventView[] = [];
  error = '';

  ngOnInit(): void {
    this.api.getStats().subscribe({
      next: s => {
        this.kpis[0].value = String(s.totalUsers);
        this.kpis[1].value = String(s.totalEvents);
        this.kpis[2].value = String(s.pendingDemandes);
        this.kpis[3].value = String(s.pendingReservations);
      },
      error: () => this.error = 'Impossible de charger les statistiques.'
    });
    this.loadPending();
  }

  private loadPending(): void {
    this.api.getPendingEvents().subscribe({
      next: events => this.pendingEvents = events.map(e => ({
        id: e.id,
        titre: e.titre,
        club: e.club || (e.organisateur ? `${e.organisateur.prenom} ${e.organisateur.nom}` : '—'),
        date: formatDate(e.dateDebut)
      })),
      error: () => this.error = 'Impossible de charger les événements en attente.'
    });
  }

  approuver(event: PendingEventView): void {
    this.api.approveEvent(event.id).subscribe(() => this.loadPending());
  }

  rejeter(event: PendingEventView): void {
    this.api.rejectEvent(event.id).subscribe(() => this.loadPending());
  }
}
