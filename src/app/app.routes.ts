import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { guestGuard } from './core/auth/guest.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/landing/landing.component').then((m) => m.LandingComponent),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/forgot-password/forgot-password.component').then(
        (m) => m.ForgotPasswordComponent,
      ),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'categories',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
  },
  {
    path: 'people',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/people/people.component').then((m) => m.PeopleComponent),
  },
  {
    path: 'receitas',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/receitas/receitas.component').then((m) => m.ReceitasComponent),
  },
  {
    path: 'bills',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/bills/bills.component').then((m) => m.BillsComponent),
  },
  {
    path: 'lancamentos',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/month-entries/month-entries.component').then(
        (m) => m.MonthEntriesComponent,
      ),
  },
  {
    path: 'dashboard/mes',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard-month/month-dashboard.component').then(
        (m) => m.MonthDashboardComponent,
      ),
  },
  {
    path: 'dashboard/ano',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard-year/year-dashboard.component').then(
        (m) => m.YearDashboardComponent,
      ),
  },
  {
    path: 'a-receber',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/receivables-month/receivables-month.component').then(
        (m) => m.ReceivablesMonthComponent,
      ),
  },
  {
    path: 'a-receber/historico',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/receivables-history/receivables-history.component').then(
        (m) => m.ReceivablesHistoryComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];
