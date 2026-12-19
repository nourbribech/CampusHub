import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppNotification, ProfileService } from '../../../core/services/profile.service';
import { AuthService } from '../../../core/services/auth';

/** Bell with the admin notifications addressed to the current user; "unread" = newer than the last time the list was opened. */
@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative">
      <button type="button" (click)="toggle()" title="Notifications"
        class="relative p-2 rounded-lg text-gray-500 hover:text-primary hover:bg-gray-100 transition">
        <span class="text-xl">🔔</span>
        <span *ngIf="unread > 0"
          class="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
          {{ unread }}
        </span>
      </button>
      <div *ngIf="open" class="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white rounded-xl shadow-xl border border-gray-100 z-50">
        <p class="px-4 py-3 text-sm font-semibold text-gray-700 border-b border-gray-100">Notifications</p>
        <p *ngIf="items.length === 0" class="px-4 py-6 text-sm text-gray-400 text-center">Aucune notification</p>
        <div *ngFor="let n of items" class="px-4 py-3 border-b border-gray-50 last:border-0">
          <p class="text-sm font-medium text-gray-800">{{ n.titre }}</p>
          <p class="text-xs text-gray-500 mt-0.5 whitespace-pre-line">{{ n.message }}</p>
          <p class="text-[11px] text-gray-400 mt-1">{{ n.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
        </div>
      </div>
    </div>`
})
export class NotificationBell implements OnInit {
  private profile = inject(ProfileService);
  private auth = inject(AuthService);

  items: AppNotification[] = [];
  unread = 0;
  open = false;

  private get key(): string {
    return `campushub_notif_seen_${this.auth.currentUser?.id ?? 'anon'}`;
  }

  ngOnInit(): void {
    if (!this.auth.isLoggedIn || typeof localStorage === 'undefined') return;
    this.profile.notifications().subscribe({
      next: list => {
        this.items = list;
        const seen = Number(localStorage.getItem(this.key) ?? 0);
        this.unread = list.filter(n => new Date(n.createdAt).getTime() > seen).length;
      },
      error: () => { /* bell stays empty */ }
    });
  }

  toggle(): void {
    this.open = !this.open;
    if (this.open) {
      localStorage.setItem(this.key, String(Date.now()));
      this.unread = 0;
    }
  }
}
