import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';
import { AdminGuard } from './core/guards/admin-guard';
import { RoleGuard } from './core/guards/role-guard';

export const routes: Routes = [
    { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
    {
        path: 'auth',
        loadChildren: () =>
            import('./features/auth/auth-module').then(m => m.AuthModule)
    },
    {
        path: 'admin',
        canActivate: [AuthGuard, AdminGuard],
        loadChildren: () => import('./features/admin/admin-module').then(m => m.AdminModule)
    },
    {
        path: 'enseignant',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ENSEIGNANT'] },
        loadChildren: () => import('./features/enseignant/enseignant-module').then(m => m.EnseignantModule)
    },
    {
        path: 'etudiant',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ETUDIANT', 'RESPONSABLE_CLUB'] },
        loadChildren: () => import('./features/etudiant/etudiant-module').then(m => m.EtudiantModule)
    },
    { path: '**', redirectTo: 'auth/login' }
];