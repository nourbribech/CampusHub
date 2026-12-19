import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../services/admin-api.service';
import { formatDate } from '../../shared/format';

interface NotifView { titre: string; message: string; cible: string; date: string; lu: number; }

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.html'
})
export class Notifications implements OnInit {
  private api = inject(AdminApiService);

  message = '';
  titre = '';
  cible = 'TOUS';
  sent = false;
  loading = false;
  error = '';
  historique: NotifView[] = [];

  ngOnInit(): void {
    this.api.getNotifications().subscribe({
      next: list => this.historique = list.map(n => ({
        titre: n.titre, message: n.message, cible: n.cible, date: formatDate(n.createdAt), lu: n.destinataires
      })),
      error: () => this.error = 'Impossible de charger l\'historique.'
    });
  }

  envoyer(): void {
    if (!this.titre || !this.message) return;
    this.loading = true;
    this.error = '';
    this.api.sendNotification(this.titre, this.message, this.cible).subscribe({
      next: n => {
        this.loading = false;
        this.sent = true;
        this.historique.unshift({ titre: n.titre, message: n.message, cible: n.cible, date: formatDate(n.createdAt), lu: n.destinataires });
        this.titre = '';
        this.message = '';
        setTimeout(() => this.sent = false, 3000);
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message || 'Envoi impossible.';
      }
    });
  }
}
