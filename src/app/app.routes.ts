import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? true : router.createUrlTree(['/login']);
};

// Every page is lazy-loaded so the first bundle stays small.
export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign in · Policy Desk',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    title: 'Overview · Policy Desk',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'policies',
    title: 'Policies · Policy Desk',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/policy-list/policy-list.component').then((m) => m.PolicyListComponent),
  },
  {
    path: 'policies/new',
    title: 'New policy · Policy Desk',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/policy-form/policy-form.component').then((m) => m.PolicyFormComponent),
  },
  {
    path: 'policies/:id/edit',
    title: 'Edit policy · Policy Desk',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/policy-form/policy-form.component').then((m) => m.PolicyFormComponent),
  },
  { path: '**', redirectTo: '' },
];
