import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { EvenementService } from '../../services/evenement.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-soumettre-evenement',
  templateUrl: './soumettre-evenement.html',
  styleUrls: ['./soumettre-evenement.scss'],
  standalone: false
})
export class SoumettreEvenementComponent {
  loading = false;
  success = false;
  errorMsg = '';

  form = {
    titre: '',
    description: '',
    lieu: '',
    dateDebut: '',
    dateFin: '',
    nbParticipantsMax: 0
  };

  constructor(
    private evenementService: EvenementService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  soumettre(): void {
    if (!this.form.titre || !this.form.dateDebut || !this.form.dateFin || !this.form.lieu || !this.form.nbParticipantsMax) {
      this.errorMsg = 'Veuillez remplir tous les champs obligatoires.';
      return;
    }
    if (new Date(this.form.dateFin) <= new Date(this.form.dateDebut)) {
      this.errorMsg = 'La date de fin doit être après la date de début.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    this.evenementService.submitEvent(this.form).subscribe({
      next: () => {
        this.success = true;
        this.loading = false;
        this.cdr.detectChanges();
        setTimeout(() => this.router.navigate(['/etudiant/dashboard']), 2000);
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Erreur lors de la soumission.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}