import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Header } from '../../components/header/header';
import { Profile, ProfileService } from '../../../core/services/profile.service';
import { AuthService } from '../../../core/services/auth';

/** "Mon profil" page for students and teachers (admins have their own inside the admin shell). */
@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, FormsModule, Header],
  templateUrl: './profile-page.html'
})
export class ProfilePage implements OnInit {
  private profileService = inject(ProfileService);
  private auth = inject(AuthService);

  profile: Profile | null = null;
  form = { prenom: '', nom: '', telephone: '', departement: '' };
  passwords = { current: '', new: '', confirm: '' };
  msg = ''; error = ''; pwdMsg = ''; pwdError = '';

  get home(): string { return this.auth.homeUrl(); }

  ngOnInit(): void {
    this.profileService.get().subscribe({
      next: p => {
        this.profile = p;
        this.form = { prenom: p.prenom, nom: p.nom, telephone: p.telephone ?? '', departement: p.departement ?? '' };
      },
      error: () => this.error = 'Impossible de charger le profil.'
    });
  }

  save(): void {
    this.msg = ''; this.error = '';
    this.profileService.update(this.form).subscribe({
      next: p => {
        this.profile = p;
        this.auth.updateStoredUser({ prenom: p.prenom, nom: p.nom, departement: p.departement, telephone: p.telephone });
        this.msg = 'Profil mis à jour.';
      },
      error: err => this.error = err.error?.message || 'Mise à jour impossible.'
    });
  }

  changePassword(): void {
    this.pwdMsg = ''; this.pwdError = '';
    this.profileService.changePassword(this.passwords.current, this.passwords.new).subscribe({
      next: r => { this.pwdMsg = r.message; this.passwords = { current: '', new: '', confirm: '' }; },
      error: err => this.pwdError = err.error?.message || 'Changement impossible.'
    });
  }
}
