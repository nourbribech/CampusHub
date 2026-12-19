import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService, AdminEvent } from '../../services/admin-api.service';
import { formatDate } from '../../shared/format';

interface EventView { id: number; titre: string; club: string; date: string; lieu: string; participants: number | string; status: string; }

// Backend statuses -> the three states this page displays
const STATUS_MAP: Record<string, string> = {
  EN_ATTENTE: 'EN_ATTENTE', OUVERT: 'APPROUVE', PLEIN: 'APPROUVE', TERMINE: 'APPROUVE',
  REJETE: 'REJETE', ANNULE: 'REJETE'
};

@Component({
  selector: 'app-events-validation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './events-validation.html'
})
export class EventsValidation implements OnInit {
  private api = inject(AdminApiService);

  events: EventView[] = [];
  error = '';

  ngOnInit(): void {
    this.api.getEvents().subscribe({
      next: events => this.events = events.map(e => this.toView(e)),
      error: () => this.error = 'Impossible de charger les événements.'
    });
  }

  private toView(e: AdminEvent): EventView {
    return {
      id: e.id,
      titre: e.titre,
      club: e.club || (e.organisateur ? `${e.organisateur.prenom} ${e.organisateur.nom}` : '—'),
      date: formatDate(e.dateDebut),
      lieu: e.lieu || '—',
      participants: e.nbParticipantsMax ?? '—',
      status: STATUS_MAP[e.statut] ?? e.statut
    };
  }

  approuver(event: EventView): void {
    this.api.approveEvent(event.id).subscribe({
      next: e => Object.assign(event, this.toView(e)),
      error: () => this.error = 'Action impossible.'
    });
  }

  rejeter(event: EventView): void {
    const commentaire = prompt('Motif du rejet ?') ?? '';
    this.api.rejectEvent(event.id, commentaire).subscribe({
      next: e => Object.assign(event, this.toView(e)),
      error: () => this.error = 'Action impossible.'
    });
  }
}
