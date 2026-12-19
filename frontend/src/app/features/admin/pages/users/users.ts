import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, AdminUser } from '../../services/admin-api.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.html'
})
export class Users implements OnInit {
  private api = inject(AdminApiService);

  users: AdminUser[] = [];
  search = '';
  error = '';

  get filteredUsers(): AdminUser[] {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.users;
    return this.users.filter(u =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q));
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getUsers().subscribe({
      next: users => this.users = users,
      error: () => this.error = 'Impossible de charger les utilisateurs.'
    });
  }

  supprimer(user: AdminUser): void {
    if (!confirm(`Supprimer ${user.prenom} ${user.nom} ?`)) return;
    this.api.deleteUser(user.id).subscribe({
      next: () => this.users = this.users.filter(u => u.id !== user.id),
      error: () => this.error = 'Suppression impossible (cet utilisateur a peut-être des données liées).'
    });
  }

  getRoleBadge(role: string): string {
    const badges: any = {
      'ETUDIANT': 'bg-blue-100 text-blue-700',
      'ENSEIGNANT': 'bg-green-100 text-green-700',
      'RESPONSABLE_CLUB': 'bg-purple-100 text-purple-700',
      'ADMIN': 'bg-red-100 text-red-700',
    };
    return badges[role] || 'bg-gray-100 text-gray-700';
  }
}
