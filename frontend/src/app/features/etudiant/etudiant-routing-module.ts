import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { ClubsComponent } from './pages/clubs/clubs';
import { EvenementsComponent } from './pages/evenements/evenements';
import { MesDemandesComponent } from './pages/mes-demandes/mes-demandes';
import { MonClubComponent } from './pages/mon-club/mon-club';
import { SoumettreEvenementComponent } from './pages/soumettre-evenement/soumettre-evenement';
import { MesEvenementsComponent } from './pages/mes-evenements/mes-evenements';

const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard',    component: DashboardComponent },
  { path: 'clubs',        component: ClubsComponent },
  { path: 'evenements',   component: EvenementsComponent },
  { path: 'mes-demandes', component: MesDemandesComponent },
  { path: 'mon-club',     component: MonClubComponent },
  { path: 'soumettre-evenement', component: SoumettreEvenementComponent },
  { path: 'mes-evenements', component: MesEvenementsComponent },
  { path: 'profil', loadComponent: () => import('../../shared/pages/profile/profile-page').then(m => m.ProfilePage) }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EtudiantRoutingModule { }