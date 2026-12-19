import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Header } from '../../../../shared/components/header/header';
import { EnseignantApiService, TeacherEvent } from '../../services/enseignant-api.service';

@Component({
  selector: 'app-enseignant-evenements',
  standalone: true,
  imports: [CommonModule, FormsModule, Header],
  templateUrl: './evenements.html'
})
export class Evenements implements OnInit {
  private api = inject(EnseignantApiService);

  tab: 'a-venir' | 'mine' = 'a-venir';
  upcoming: TeacherEvent[] = [];
  mine: TeacherEvent[] = [];
  error = '';
  showForm = false;
  formError = '';
  form: TeacherEvent = this.empty();

  private empty(): TeacherEvent {
    return { titre: '', description: '', dateDebut: '', dateFin: '', lieu: '', nbParticipantsMax: null };
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.upcomingEvents().subscribe({
      next: e => this.upcoming = e.filter(x => x.statut === 'OUVERT' || x.statut === 'PLEIN'),
      error: () => this.error = 'Impossible de charger les événements.'
    });
    this.api.myEvents().subscribe({ next: e => this.mine = e });
  }

  statusClass(s?: string): string {
    return ({ EN_ATTENTE: 'bg-yellow-100 text-yellow-700', OUVERT: 'bg-green-100 text-green-700', PLEIN: 'bg-blue-100 text-blue-700',
      REJETE: 'bg-red-100 text-red-700', ANNULE: 'bg-gray-200 text-gray-600', TERMINE: 'bg-gray-100 text-gray-500' } as any)[s ?? ''] ?? 'bg-gray-100 text-gray-700';
  }

  create(): void {
    this.formError = '';
    // datetime-local gives "YYYY-MM-DDTHH:mm"; the backend expects seconds too
    const withSeconds = (v: string) => v.length === 16 ? v + ':00' : v;
    this.api.createEvent({ ...this.form, dateDebut: withSeconds(this.form.dateDebut), dateFin: withSeconds(this.form.dateFin) }).subscribe({
      next: e => { this.mine.unshift(e); this.showForm = false; this.form = this.empty(); this.tab = 'mine'; },
      error: err => this.formError = err.error?.message || 'Création impossible.'
    });
  }

  cancel(e: TeacherEvent): void {
    if (!confirm(`Annuler « ${e.titre} » ?`)) return;
    this.api.cancelEvent(e).subscribe({ next: u => Object.assign(e, u), error: err => this.error = err.error?.message || 'Action impossible.' });
  }

  remove(e: TeacherEvent): void {
    if (!confirm(`Supprimer « ${e.titre} » ?`)) return;
    this.api.deleteEvent(e.id!).subscribe({
      next: () => this.mine = this.mine.filter(x => x.id !== e.id),
      error: err => this.error = err.error?.message || 'Suppression impossible.'
    });
  }
}
