import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService } from '../../services/admin-api.service';
import { timeAgo } from '../../shared/format';

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  ETUDIANT: { label: 'Étudiants', color: 'bg-blue-500' },
  ENSEIGNANT: { label: 'Enseignants', color: 'bg-green-500' },
  RESPONSABLE_CLUB: { label: 'Responsables clubs', color: 'bg-purple-500' },
  ADMIN: { label: 'Admins', color: 'bg-red-500' },
};

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.html'
})
export class Analytics implements OnInit {
  private api = inject(AdminApiService);

  // `change` is shown as a small badge next to each figure
  stats: { label: string; value: string; change: string; up: boolean; icon: string }[] = [];
  eventsByMonth: { month: string; count: number; height: string }[] = [];
  usersByRole: { role: string; count: number; percentage: number; color: string }[] = [];
  recentActivity: { action: string; detail: string; time: string; icon: string }[] = [];
  error = '';

  ngOnInit(): void {
    this.api.getAnalytics().subscribe({
      next: a => {
        this.stats = [
          { label: 'Total utilisateurs', value: String(a.totalUsers), change: 'comptes', up: true, icon: '👥' },
          { label: 'Événements', value: String(a.totalEvents), change: `${a.totalRegistrations} inscriptions`, up: true, icon: '📅' },
          { label: 'Taux de remplissage', value: `${a.participationRate}%`, change: 'des places', up: a.participationRate >= 50, icon: '🎯' },
          { label: 'Demandes traitées', value: String(a.demandesTraitees), change: `sur ${a.demandesTotal}`, up: a.demandesTraitees >= a.demandesTotal / 2, icon: '📋' },
        ];
        const max = Math.max(1, ...a.eventsByMonth.map(m => m.count));
        this.eventsByMonth = a.eventsByMonth.map(m => ({ ...m, height: `${Math.max(4, Math.round(100 * m.count / max))}%` }));
        const total = Math.max(1, a.totalUsers);
        this.usersByRole = Object.entries(a.usersByRole).map(([role, count]) => ({
          role: ROLE_LABELS[role]?.label ?? role,
          color: ROLE_LABELS[role]?.color ?? 'bg-gray-500',
          count,
          percentage: Math.round(100 * count / total)
        }));
        this.recentActivity = a.recentActivity.map(r => ({ action: r.action, detail: r.detail, icon: r.icon, time: timeAgo(r.date) }));
      },
      error: () => this.error = 'Impossible de charger les statistiques.'
    });
  }
}
