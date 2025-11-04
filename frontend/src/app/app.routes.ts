import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/pets', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./components/auth/register/register.component').then(m => m.RegisterComponent) },
  { path: 'pets', loadComponent: () => import('./components/pets/pet-list/pet-list.component').then(m => m.PetListComponent) },
  { path: 'pets/:id', loadComponent: () => import('./components/pets/pet-detail/pet-detail.component').then(m => m.PetDetailComponent) },
  { path: 'adoptions', loadComponent: () => import('./components/adoptions/adoption-list/adoption-list.component').then(m => m.AdoptionListComponent), canActivate: [authGuard] },
  { path: 'donate', loadComponent: () => import('./components/donations/donate/donate.component').then(m => m.DonateComponent), canActivate: [authGuard] },
  { path: 'profile', loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent), canActivate: [authGuard] },
  { path: 'classify', loadComponent: () => import('./components/pets/image-classify/image-classify.component').then(m => m.ImageClassifyComponent), canActivate: [authGuard] },
];

