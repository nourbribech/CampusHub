import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AdminApiService, AdminDemande } from '../../services/admin-api.service';
import { formatDate } from '../../shared/format';

interface RequestView { id: number; type: string; demandeur: string; detail: string; date: string; status: string; comment?: string; }

@Component({
  selector: 'app-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './requests.html'
})
export class Requests implements OnInit {
  private api = inject(AdminApiService);

  activeTab = 'tous';
  rejectComment = '';
  showRejectModal = false;
  selectedRequest: RequestView | null = null;
  requests: RequestView[] = [];
  error = '';

  ngOnInit(): void {
    // DemandeAdmin only stores the student id, so resolve names from the user list
    forkJoin({ demandes: this.api.getDemandes(), users: this.api.getUsers() }).subscribe({
      next: ({ demandes, users }) => {
        const names = new Map(users.map(u => [u.id, `${u.prenom} ${u.nom}`]));
        this.requests = demandes.map(d => this.toView(d, names));
      },
      error: () => this.error = 'Impossible de charger les demandes.'
    });
  }

  private toView(d: AdminDemande, names: Map<number, string>): RequestView {
    return {
      id: d.id,
      type: d.type,
      demandeur: (d.studentId != null && names.get(d.studentId)) || '—',
      detail: d.detail,
      date: formatDate(d.submittedAt || d.createdAt),
      status: d.statut,
      comment: d.commentaireAdmin
    };
  }

  get filteredRequests() {
    if (this.activeTab === 'tous') return this.requests;
    return this.requests.filter(r => r.status === this.activeTab.toUpperCase());
  }

  approuver(r: RequestView): void {
    this.api.approveDemande(r.id).subscribe({
      next: () => r.status = 'APPROUVE',
      error: () => this.error = 'Action impossible.'
    });
  }

  openRejectModal(r: RequestView): void {
    this.selectedRequest = r;
    this.showRejectModal = true;
    this.rejectComment = '';
  }

  confirmerRejet(): void {
    const r = this.selectedRequest;
    if (r) {
      const comment = this.rejectComment;
      this.api.rejectDemande(r.id, comment).subscribe({
        next: () => { r.status = 'REJETE'; r.comment = comment; },
        error: () => this.error = 'Action impossible.'
      });
    }
    this.showRejectModal = false;
    this.selectedRequest = null;
  }

  getTypeIcon(type: string): string {
    const icons: any = { 'CERTIFICAT': '📜', 'REMBOURSEMENT': '💰', 'MATERIEL': '🖥️', 'RESERVATION_SALLE': '🏫' };
    return icons[type] || '📋';
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'EN_ATTENTE': 'bg-yellow-100 text-yellow-700',
      'APPROUVE': 'bg-green-100 text-green-700',
      'REJETE': 'bg-red-100 text-red-700',
    };
    return classes[status] || 'bg-gray-100 text-gray-700';
  }
}
