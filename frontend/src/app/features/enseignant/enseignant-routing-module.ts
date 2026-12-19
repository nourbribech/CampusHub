import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard')
      .then(m => m.DashboardComponent)
  },
  {
    path: 'reservation-salle',
    loadComponent: () => import('./pages/reservation-salle/reservation-salle')
      .then(m => m.ReservationSalle)
  },
  {
    path: 'mes-reservations',
    loadComponent: () => import('./pages/mes-reservations/mes-reservations')
      .then(m => m.MesReservations)
  },
  {
    path: 'calendrier',
    loadComponent: () => import('./pages/calendrier/calendrier')
      .then(m => m.Calendrier)
  },
  {
    path: 'evenements',
    loadComponent: () => import('./pages/evenements/evenements')
      .then(m => m.Evenements)
  },
  {
    path: 'demandes',
    loadComponent: () => import('./pages/demandes/demandes')
      .then(m => m.Demandes)
  },
  {
    path: 'profil',
    loadComponent: () => import('../../shared/pages/profile/profile-page')
      .then(m => m.ProfilePage)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EnseignantRoutingModule { }