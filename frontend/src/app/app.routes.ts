import { Routes } from '@angular/router';
import type { PageKey } from './core/page-title';

export const routes: Routes = [
  {
    path: '',
    title: 'home' satisfies PageKey,
    loadComponent: () => import('./pages/home').then((m) => m.Home),
  },
  {
    path: 'servicios',
    title: 'services' satisfies PageKey,
    loadComponent: () => import('./pages/services').then((m) => m.Services),
  },
  {
    path: 'apps',
    title: 'apps' satisfies PageKey,
    loadComponent: () => import('./pages/apps').then((m) => m.Apps),
  },
  {
    path: 'apps/:slug',
    title: 'app' satisfies PageKey,
    loadComponent: () => import('./pages/app-detail').then((m) => m.AppDetail),
  },
  {
    path: '**',
    title: 'notFound' satisfies PageKey,
    loadComponent: () => import('./pages/not-found').then((m) => m.NotFound),
  },
];
