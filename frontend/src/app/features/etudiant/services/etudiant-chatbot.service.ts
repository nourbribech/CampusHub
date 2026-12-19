import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { Message, Action } from '../../enseignant/services/chatbot';

@Injectable()
export class EtudiantChatbot {
  private messagesSubject = new BehaviorSubject<Message[]>([]);
  public messages$ = this.messagesSubject.asObservable();

  private conversationState = { etape: 'accueil', data: {} as any };

  constructor(private router: Router) {
    this.envoyerMessageBot(
      "👋 Bonjour ! Je suis **Claude**, votre assistant étudiant ENICarthage.\n\n" +
      "Comment puis-je vous aider aujourd'hui ?",
      [
        { label: '🎉 Voir les événements', type: 'link', data: '/etudiant/evenements' },
        { label: '🏛️ Voir les clubs', type: 'link', data: '/etudiant/clubs' },
        { label: '📋 Mes demandes', type: 'link', data: '/etudiant/mes-demandes' },
        { label: '❓ Aide', type: 'function', data: 'aide' }
      ]
    );
  }

  envoyerMessageUtilisateur(texte: string): void {
    this.ajouterMessage({
      id: this.genererID(),
      texte,
      auteur: 'user',
      timestamp: new Date()
    });
    this.traiterMessage(texte);
  }

  private traiterMessage(texte: string): void {
    const t = texte.toLowerCase().trim();

    if (this.detecter(t, ['événement', 'evenement', 'event', 'inscription', 'inscrire'])) {
      this.afficherEvenements();
    } else if (this.detecter(t, ['club', 'candidat', 'rejoindre'])) {
      this.afficherClubs();
    } else if (this.detecter(t, ['demande', 'document', 'certificat', 'attestation', 'relevé'])) {
      this.afficherDemandes();
    } else if (this.detecter(t, ['aide', 'help', 'comment'])) {
      this.afficherAide();
    } else if (this.detecter(t, ['bonjour', 'salut', 'hello'])) {
      this.saluer();
    } else if (this.detecter(t, ['merci', 'super', 'parfait'])) {
      this.envoyerMessageBot("😊 Avec plaisir ! N'hésitez pas si vous avez d'autres questions.");
    } else if (this.detecter(t, ['proposer', 'soumettre', 'créer un événement', 'nouveau événement'])) {
  this.afficherSoumettreEvenement();
    } else if (this.detecter(t, ['mes événements', 'mes evenements', 'événements soumis'])) {
  this.envoyerMessageBot(
    "📋 **Mes événements soumis**\n\nConsultez et gérez vos événements.",
    [{ label: '📋 Mes événements', type: 'link', data: '/etudiant/mes-evenements' }]
  );
}
    else {
      this.envoyerMessageBot(
        "🤔 Je n'ai pas bien compris votre demande.\n\n" +
        "💡 Essayez : \"événements\", \"clubs\", \"mes demandes\", ou \"aide\"",
        [
          { label: '🎉 Événements', type: 'link', data: '/etudiant/evenements' },
          { label: '🏛️ Clubs', type: 'link', data: '/etudiant/clubs' },
          { label: '❓ Aide', type: 'function', data: 'aide' }
        ]
      );
    }
  }

  private detecter(texte: string, mots: string[]): boolean {
    return mots.some(m => texte.includes(m));
  }

  private afficherEvenements(): void {
    this.envoyerMessageBot(
      "🎉 **Événements du campus**\n\n" +
      "Découvrez et inscrivez-vous aux événements organisés par ENICarthage :\n\n" +
      "✅ Voir les événements disponibles\n" +
      "✅ S'inscrire en un clic\n" +
      "✅ Gérer vos inscriptions\n\n" +
      "Cliquez ci-dessous pour accéder à la liste complète :",
      [
        { label: '🎉 Voir les événements', type: 'link', data: '/etudiant/evenements' }
      ]
    );
  }

  private afficherClubs(): void {
    this.envoyerMessageBot(
      "🏛️ **Clubs étudiants**\n\n" +
      "Rejoignez un club et participez à la vie du campus :\n\n" +
      "✅ Clubs actifs disponibles\n" +
      "✅ Soumettre une candidature\n" +
      "✅ Suivre le statut de votre candidature\n\n" +
      "Accédez à la liste des clubs :",
      [
        { label: '🏛️ Voir les clubs', type: 'link', data: '/etudiant/clubs' }
      ]
    );
  }

  private afficherDemandes(): void {
    this.envoyerMessageBot(
      "📋 **Mes demandes de documents**\n\n" +
      "Gérez vos demandes administratives :\n\n" +
      "✅ Certificat de scolarité\n" +
      "✅ Relevé de notes\n" +
      "✅ Attestation de présence\n" +
      "✅ Carte étudiant\n\n" +
      "Accédez à vos demandes :",
      [
        { label: '📋 Mes demandes', type: 'link', data: '/etudiant/mes-demandes' }
      ]
    );
  }

  private afficherAide(): void {
    this.envoyerMessageBot(
      "📚 **Guide étudiant CampusHub**\n\n" +
      "Voici ce que je peux faire pour vous :\n\n" +
      "🎉 **Événements** - Voir et s'inscrire aux événements\n" +
      "🏛️ **Clubs** - Rejoindre un club étudiant\n" +
      "📋 **Demandes** - Soumettre des demandes de documents\n\n" +
      "💬 **Exemples :**\n" +
      "• \"Voir les événements\"\n" +
      "• \"Rejoindre un club\"\n" +
      "• \"Demande de certificat\"\n",
      [
        { label: '🎉 Événements', type: 'link', data: '/etudiant/evenements' },
        { label: '🏛️ Clubs', type: 'link', data: '/etudiant/clubs' },
        { label: '📋 Demandes', type: 'link', data: '/etudiant/mes-demandes' },
        { label: '🎉 Proposer un événement', type: 'link', data: '/etudiant/soumettre-evenement' },

      ]
    );
  }

  private saluer(): void {
    const h = new Date().getHours();
    const salut = h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    this.envoyerMessageBot(
      `${salut} ! 👋\n\nComment puis-je vous aider aujourd'hui ?`,
      [
        { label: '🎉 Événements', type: 'link', data: '/etudiant/evenements' },
        { label: '🏛️ Clubs', type: 'link', data: '/etudiant/clubs' },
        { label: '❓ Aide', type: 'function', data: 'aide' }
      ]
    );
  }

  private envoyerMessageBot(texte: string, actions?: Action[]): void {
    setTimeout(() => {
      this.ajouterMessage({ id: this.genererID(), texte, auteur: 'bot', timestamp: new Date(), actions });
    }, 500);
  }

  private ajouterMessage(message: Message): void {
    this.messagesSubject.next([...this.messagesSubject.value, message]);
  }

  private genererID(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  reinitialiser(): void {
    this.messagesSubject.next([]);
    this.conversationState = { etape: 'accueil', data: {} };
    this.saluer();
  }

  executerAction(action: Action): void {
    if (action.type === 'function') {
      switch (action.data) {
        case 'aide': this.afficherAide(); break;
        case 'accueil': this.saluer(); break;
      }
    }
  }
  private afficherSoumettreEvenement(): void {
  this.envoyerMessageBot(
    "🎉 **Proposer un événement**\n\n" +
    "En tant que responsable de club, vous pouvez soumettre un événement pour approbation par l'administration.\n\n" +
    "Remplissez le formulaire avec :\n" +
    "✅ Titre et description\n" +
    "✅ Lieu et dates\n" +
    "✅ Nombre de participants\n\n" +
    "L'administration examinera votre demande avant publication.",
    [
      { label: '🚀 Soumettre un événement', type: 'link', data: '/etudiant/soumettre-evenement' }
    ]
  );
}
}