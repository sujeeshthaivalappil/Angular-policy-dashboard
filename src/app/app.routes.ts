import { Routes } from '@angular/router';

// Every page is lazy-loaded so the first bundle stays small.
export const routes: Routes = [
  {
    path: '',
    title: 'Overview · Policy Desk',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'policies',
    title: 'Policies · Policy Desk',
    loadComponent: () => import('./pages/policy-list/policy-list.component').then((m) => m.PolicyListComponent),
  },
  {
    path: 'policies/new',
    title: 'New policy · Policy Desk',
    loadComponent: () => import('./pages/policy-form/policy-form.component').then((m) => m.PolicyFormComponent),
  },
  {
    path: 'policies/:id/edit',
    title: 'Edit policy · Policy Desk',
    loadComponent: () => import('./pages/policy-form/policy-form.component').then((m) => m.PolicyFormComponent),
  },
  { path: '**', redirectTo: '' },
];
