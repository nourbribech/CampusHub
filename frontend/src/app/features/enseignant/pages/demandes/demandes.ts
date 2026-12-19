import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Header } from '../../../../shared/components/header/header';
import { EnseignantApiService, TeacherRequest } from '../../services/enseignant-api.service';

@Component({
  selector: 'app-enseignant-demandes',
  standalone: true,
  imports: [CommonModule, FormsModule, Header],
  templateUrl: './demandes.html'
})
export class Demandes implements OnInit {
  private api = inject(EnseignantApiService);

  readonly types = [
    { value: 'WORK_CERTIFICATE', label: 'Attestation de travail', icon: '📜' },
    { value: 'PAYSLIP', label: 'Fiche de paie', icon: '💰' },
    { value: 'LEAVE_REQUEST', label: 'Demande de congé', icon: '🌴' },
    { value: 'TEACHING_MATERIAL', label: 'Matériel pédagogique', icon: '🖥️' },
    { value: 'OTHER', label: 'Autre', icon: '📋' },
  ];

  demandes: TeacherRequest[] = [];
  type = 'WORK_CERTIFICATE';
  message = '';
  error = '';
  sent = false;
  loading = false;

  ngOnInit(): void {
    this.api.myRequests().subscribe({
      next: d => this.demandes = d.sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? '')),
      error: () => this.error = 'Impossible de charger vos demandes.'
    });
  }

  label(type: string): string { return this.types.find(t => t.value === type)?.label ?? type; }
  icon(type: string): string { return this.types.find(t => t.value === type)?.icon ?? '📋'; }

  statusClass(s: string): string {
    return ({ EN_ATTENTE: 'bg-yellow-100 text-yellow-700', APPROUVE: 'bg-green-100 text-green-700', REJETE: 'bg-red-100 text-red-700' } as any)[s] ?? 'bg-gray-100 text-gray-700';
  }

  submit(): void {
    if (!this.message.trim()) return;
    this.loading = true;
    this.error = '';
    this.api.submitRequest(this.type, this.message.trim()).subscribe({
      next: d => {
        this.demandes.unshift(d);
        this.message = '';
        this.loading = false;
        this.sent = true;
        setTimeout(() => this.sent = false, 3000);
      },
      error: err => { this.loading = false; this.error = err.error?.message || 'Envoi impossible.'; }
    });
  }
}
