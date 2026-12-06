import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'p3' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.LoginPage)
  },
  {
    path: 'logout',
    loadComponent: () => import('./pages/logout/logout').then(m => m.LogoutPage)
  },
  {
    path: 'p3',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/p3/p3').then(m => m.P3Page)
  },
  { path: '**', redirectTo: 'p3' }
];
