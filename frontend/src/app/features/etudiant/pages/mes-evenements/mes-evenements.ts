import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { EvenementService } from '../../services/evenement.service';
import { Evenement } from '../../../../core/models';

@Component({
  selector: 'app-mes-evenements',
  templateUrl: './mes-evenements.html',
  styleUrls: ['./mes-evenements.scss'],
  standalone: false
})
export class MesEvenementsComponent implements OnInit {
  evenements: Evenement[] = [];
  loading = true;

  constructor(
    private evenementService: EvenementService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.evenementService.getMesEvenements().subscribe({
      next: (data) => {
        this.evenements = data;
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

  supprimer(id: number): void {
    if (!confirm('Supprimer définitivement cet événement ?')) return;
    this.evenementService.deleteEvenement(id).subscribe({
      next: () => this.load(),
      error: (err) => alert(err.error?.message || 'Erreur lors de la suppression')
    });
  }

  annuler(id: number): void {
    if (!confirm('Annuler cet événement ? Les inscrits seront notifiés.')) return;
    this.evenementService.annulerEvenement(id).subscribe({
      next: () => this.load(),
      error: (err) => alert(err.error?.message || 'Erreur lors de l\'annulation')
    });
  }

  getStatutClass(statut: string): string {
    const map: Record<string, string> = {
      'EN_ATTENTE': 'bg-yellow-100 text-yellow-700',
      'OUVERT':     'bg-green-100 text-green-700',
      'PLEIN':      'bg-blue-100 text-blue-700',
      'ANNULE':     'bg-gray-100 text-gray-500',
      'TERMINE':    'bg-gray-100 text-gray-500',
      'REJETE':     'bg-red-100 text-red-700',
    };
    return map[statut] ?? '';
  }

  getStatutLabel(statut: string): string {
    const map: Record<string, string> = {
      'EN_ATTENTE': '⏳ En attente',
      'OUVERT':     '✅ Approuvé',
      'PLEIN':      '🔴 Complet',
      'ANNULE':     '❌ Annulé',
      'TERMINE':    '🏁 Terminé',
      'REJETE':     '🚫 Rejeté',
    };
    return map[statut] ?? statut;
  }

  canDelete(statut: string): boolean {
    return statut === 'EN_ATTENTE';
  }

  canCancel(statut: string): boolean {
    return statut === 'OUVERT' || statut === 'PLEIN';
  }
}