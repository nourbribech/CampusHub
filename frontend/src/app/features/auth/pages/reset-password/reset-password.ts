import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { matchPassword } from '../../../../shared/validators/match-password';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.html'
})
export class ResetPasswordComponent {
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';
  loading = false;
  done = false;
  errorMsg = '';

  form = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', Validators.required]
  }, { validators: matchPassword });

  onSubmit(): void {
    if (this.form.invalid || !this.token) return;
    this.loading = true;
    this.errorMsg = '';
    this.auth.resetPassword(this.token, this.form.value.password!).subscribe({
      next: () => { this.loading = false; this.done = true; },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Lien invalide ou expiré.';
      }
    });
  }
}
