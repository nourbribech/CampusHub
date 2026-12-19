import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChatbotWidget } from "./shared/components/chatbot-widget/chatbot-widget";
import { AuthService } from './core/services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, ChatbotWidget],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent {
  title = 'campushub-frontend';

  constructor(public authService: AuthService) {}

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  /** The assistant is for students and teachers, once logged in. */
  get showChatbot(): boolean {
    return this.authService.hasRole('ETUDIANT', 'RESPONSABLE_CLUB', 'ENSEIGNANT') && !this.authService.isAdmin;
  }
}