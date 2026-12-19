import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DemandeService } from '../../services/demande.service';
import { Demande } from '../../../../core/models';

@Component({
  selector: 'app-mes-demandes',
  templateUrl: './mes-demandes.html',
  styleUrls: ['./mes-demandes.scss'],
  standalone: false
})
export class MesDemandesComponent implements OnInit {
  demandes: Demande[] = [];
  loading = true;
  showNewDemandeForm = false;
  newDemandeType = '';
  newDemandeDetail = '';

  constructor(
    private demandeService: DemandeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDemandes();
  }

  private loadDemandes(): void {
    this.loading = true;
    this.demandeService.getMyRequests().subscribe({
      next: (data) => { this.demandes = data; },
      error: (err) => { console.error(err); this.loading = false; this.cdr.detectChanges(); },
      complete: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  ouvrirNouvelleDemandeModal(): void {
    this.showNewDemandeForm = !this.showNewDemandeForm;
    this.cdr.detectChanges();
  }

  soumettreNouvelledEmande(): void {
    if (!this.newDemandeType || !this.newDemandeDetail) return;
    this.demandeService.submitRequest({
      type: this.newDemandeType as any,
      detail: this.newDemandeDetail
    }).subscribe({
      next: () => {
        this.showNewDemandeForm = false;
        this.newDemandeType = '';
        this.newDemandeDetail = '';
        this.loadDemandes();
      },
      error: (err) => alert('Erreur: ' + (err.error?.message || 'Impossible de soumettre'))
    });
  }

  countByStatus(statut: string): number {
    return this.demandes.filter(d => d.statut === statut).length;
  }

  getStatutClass(statut: string): string {
    const map: Record<string, string> = {
      'APPROUVE':   'bg-green-100 text-green-700 border-green-200',
      'REJETE':     'bg-red-100 text-red-700 border-red-200',
      'EN_ATTENTE': 'bg-yellow-100 text-yellow-700 border-yellow-200'
    };
    return map[statut] ?? '';
  }

  getStatutIcon(statut: string): string {
    const map: Record<string, string> = {
      'APPROUVE': '✅', 'REJETE': '❌', 'EN_ATTENTE': '⏳'
    };
    return map[statut] ?? '';
  }

  getStatutLabel(statut: string): string {
    const map: Record<string, string> = {
      'APPROUVE': 'Approuvée', 'REJETE': 'Rejetée', 'EN_ATTENTE': 'En attente'
    };
    return map[statut] ?? statut;
  }
}