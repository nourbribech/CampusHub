import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { Message, Action } from '../../features/enseignant/services/chatbot';

export interface IChatbot {
  messages$: Observable<Message[]>;
  envoyerMessageUtilisateur(texte: string): void;
  executerAction(action: Action): void;
  reinitialiser(): void;
}

export const CHATBOT_TOKEN = new InjectionToken<IChatbot>('CHATBOT_TOKEN');