import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, AdminUser, UserForm } from '../../services/admin-api.service';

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

  readonly allRoles = ['ETUDIANT', 'RESPONSABLE_CLUB', 'ENSEIGNANT', 'ADMIN'];
  showForm = false;
  editing: AdminUser | null = null;
  form: UserForm = this.emptyForm();
  formError = '';
  saving = false;

  private emptyForm(): UserForm {
    return { nom: '', prenom: '', email: '', password: '', roles: ['ETUDIANT'], departement: '', telephone: '' };
  }

  openCreate(): void {
    this.editing = null;
    this.form = this.emptyForm();
    this.formError = '';
    this.showForm = true;
  }

  openEdit(user: AdminUser): void {
    this.editing = user;
    this.form = { nom: user.nom, prenom: user.prenom, email: user.email, password: '',
      roles: [...user.roles], departement: user.departement ?? '', telephone: user.telephone ?? '' };
    this.formError = '';
    this.showForm = true;
  }

  toggleRole(role: string): void {
    this.form.roles = this.form.roles.includes(role)
      ? this.form.roles.filter(r => r !== role)
      : [...this.form.roles, role];
  }

  save(): void {
    this.saving = true;
    this.formError = '';
    const req = this.editing
      ? this.api.updateUser(this.editing.id, this.form)
      : this.api.createUser(this.form);
    req.subscribe({
      next: saved => {
        this.saving = false;
        this.showForm = false;
        if (this.editing) this.users = this.users.map(u => u.id === saved.id ? saved : u);
        else this.users = [...this.users, saved];
      },
      error: err => {
        this.saving = false;
        this.formError = err.error?.message || 'Enregistrement impossible.';
      }
    });
  }

  supprimer(user: AdminUser): void {
    if (!confirm(`Supprimer ${user.prenom} ${user.nom} ?`)) return;
    this.api.deleteUser(user.id).subscribe({
      next: () => this.users = this.users.filter(u => u.id !== user.id),
      error: err => this.error = err.error?.message || 'Suppression impossible.'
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
