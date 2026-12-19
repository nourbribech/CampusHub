import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../../../core/services/profile.service';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html'
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  private auth = inject(AuthService);

  saved = false;
  error = '';
  passwordMsg = '';
  passwordError = '';

  admin = { prenom: '', nom: '', email: '', telephone: '', role: 'Administrateur', depuis: '' };
  passwords = { current: '', new: '', confirm: '' };

  ngOnInit(): void {
    this.profileService.get().subscribe({
      next: p => this.admin = {
        prenom: p.prenom, nom: p.nom, email: p.email, telephone: p.telephone ?? '',
        role: 'Administrateur',
        depuis: p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '—'
      },
      error: () => this.error = 'Impossible de charger le profil.'
    });
  }

  saveProfile(): void {
    this.error = '';
    const { prenom, nom, telephone } = this.admin;
    this.profileService.update({ prenom, nom, telephone }).subscribe({
      next: p => {
        this.auth.updateStoredUser({ prenom: p.prenom, nom: p.nom, telephone: p.telephone });
        this.saved = true;
        setTimeout(() => this.saved = false, 3000);
      },
      error: err => this.error = err.error?.message || 'Mise à jour impossible.'
    });
  }

  changePassword(): void {
    if (this.passwords.new !== this.passwords.confirm) return;
    this.passwordMsg = '';
    this.passwordError = '';
    this.profileService.changePassword(this.passwords.current, this.passwords.new).subscribe({
      next: r => {
        this.passwordMsg = r.message;
        this.passwords = { current: '', new: '', confirm: '' };
      },
      error: err => this.passwordError = err.error?.message || 'Changement impossible.'
    });
  }
}
