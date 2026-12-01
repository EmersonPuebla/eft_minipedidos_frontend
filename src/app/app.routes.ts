import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'panel' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.LoginPage)
  },
  {
    path: 'panel',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/panel/panel').then(m => m.PanelPage)
  },
  {
    path: 'p3',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/p3/p3').then(m => m.P3Page)
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/admin/admin').then(m => m.AdminPage)
  },
  { path: '**', redirectTo: 'panel' }
];
