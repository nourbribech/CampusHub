import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, AdminClub, AdminUser, ClubForm } from '../../services/admin-api.service';

interface ClubView { id: number; nom: string; responsable: string; membres: number; status: string; categorie: string; }

@Component({
  selector: 'app-clubs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clubs.html'
})
export class Clubs implements OnInit {
  private api = inject(AdminApiService);

  clubs: ClubView[] = [];
  error = '';

  showForm = false;
  form: ClubForm = { nom: '', description: '', categorie: '', headId: null };
  students: AdminUser[] = [];
  formError = '';

  openCreate(): void {
    this.form = { nom: '', description: '', categorie: '', headId: null };
    this.formError = '';
    this.showForm = true;
    if (this.students.length === 0) {
      this.api.getUsers().subscribe(users =>
        this.students = users.filter(u => u.roles.includes('ETUDIANT')));
    }
  }

  create(): void {
    this.formError = '';
    this.api.createClub(this.form).subscribe({
      next: c => { this.clubs = [...this.clubs, this.toView(c)]; this.showForm = false; },
      error: err => this.formError = err.error?.message || 'Création impossible.'
    });
  }

  ngOnInit(): void {
    this.api.getClubs().subscribe({
      next: clubs => this.clubs = clubs.map(c => this.toView(c)),
      error: () => this.error = 'Impossible de charger les clubs.'
    });
  }

  private toView(c: AdminClub): ClubView {
    return {
      id: c.id,
      nom: c.nom,
      responsable: c.responsable || '—',
      membres: c.nombreMembres ?? 0,
      status: c.statut,
      categorie: c.categorie || '—'
    };
  }

  approuver(club: ClubView): void {
    this.api.approveClub(club.id).subscribe({
      next: c => club.status = c.statut,
      error: () => this.error = 'Action impossible.'
    });
  }

  suspendre(club: ClubView): void {
    this.api.suspendClub(club.id).subscribe({
      next: c => club.status = c.statut,
      error: () => this.error = 'Action impossible.'
    });
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'ACTIF': 'bg-green-100 text-green-700',
      'EN_ATTENTE': 'bg-yellow-100 text-yellow-700',
      'SUSPENDU': 'bg-red-100 text-red-700',
    };
    return classes[status] || 'bg-gray-100 text-gray-700';
  }
}
