import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { matchPassword } from '../../../../shared/validators/match-password';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.html'
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  departements = ['Informatique', 'Mécatronique', 'Génie Industriel', 'Génie Électrique', 'Génie Civil'];
  loading = false;
  errorMsg = '';

  form = this.fb.group({
    prenom: ['', Validators.required],
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    departement: [''],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', Validators.required]
  }, { validators: matchPassword });

  invalid(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && c.touched;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    const { confirm, ...data } = this.form.getRawValue();
    this.auth.register({
      nom: data.nom!, prenom: data.prenom!, email: data.email!,
      password: data.password!, departement: data.departement || undefined
    }).subscribe({
      next: () => this.router.navigateByUrl(this.auth.homeUrl()),
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Inscription impossible.';
      }
    });
  }
}
