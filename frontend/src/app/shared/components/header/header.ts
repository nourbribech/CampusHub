import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import { NotificationBell } from '../notification-bell/notification-bell';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, NotificationBell],
  templateUrl: './header.html',
  styleUrls: ['./header.scss']
})
export class Header {
  private auth = inject(AuthService);

  @Input() titre = '';
  @Input() sousTitre = '';
  @Input() showRetour = true;
  @Input() retourRoute = '/enseignant/dashboard';

  readonly teacherLinks = [
    { label: 'Tableau de bord', route: '/enseignant/dashboard' },
    { label: 'Réserver', route: '/enseignant/reservation-salle' },
    { label: 'Mes réservations', route: '/enseignant/mes-reservations' },
    { label: 'Calendrier', route: '/enseignant/calendrier' },
    { label: 'Événements', route: '/enseignant/evenements' },
    { label: 'Demandes', route: '/enseignant/demandes' },
  ];

  get isTeacher(): boolean {
    return this.auth.hasRole('ENSEIGNANT');
  }

  get profileRoute(): string {
    return this.isTeacher ? '/enseignant/profil' : '/etudiant/profil';
  }

  get initials(): string {
    const u = this.auth.currentUser;
    return u ? `${u.prenom?.charAt(0) ?? ''}${u.nom?.charAt(0) ?? ''}` : '';
  }

  logout(): void {
    this.auth.logout();
  }
}
