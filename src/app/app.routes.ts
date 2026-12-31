import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { guestGuard } from './core/auth/guest.guard';
import { AuthShellComponent } from './shell/auth-shell.component';

export const routes: Routes = [
  // Public area — no header, no tab bar. Guest-guarded so a signed-in user
  // is redirected straight into the authenticated shell.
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
  // Public read-only page opened from a shared link. No guard: it must work whether
  // or not the visitor (or the owner) is signed in. The token travels in the URL
  // fragment (#token=...), never as a path segment or query param.
  {
    path: 'shared/receivables',
    loadComponent: () =>
      import('./features/shared-receivables-component/shared-receivables-component').then(
        (m) => m.SharedReceivablesComponent,
      ),
  },

  // Authenticated area — AuthShellComponent wraps every screen below with the
  // header (screen title + user name) and the bottom tab bar.
  {
    path: '',
    component: AuthShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () =>
          import('./features/dashboard-month/month-dashboard.component').then(
            (m) => m.MonthDashboardComponent,
          ),
      },
      {
        path: 'dashboard/year',
        data: { title: 'Dashboard anual' },
        loadComponent: () =>
          import('./features/dashboard-year/year-dashboard.component').then(
            (m) => m.YearDashboardComponent,
          ),
      },
      {
        path: 'entries',
        data: { title: 'Lançamentos' },
        loadComponent: () =>
          import('./features/month-entries/month-entries.component').then(
            (m) => m.MonthEntriesComponent,
          ),
      },
      {
        path: 'receivables',
        data: { title: 'A receber' },
        loadComponent: () =>
          import('./features/receivables-month/receivables-month.component').then(
            (m) => m.ReceivablesMonthComponent,
          ),
      },
      {
        path: 'receivables/history',
        data: { title: 'Histórico de recebíveis' },
        loadComponent: () =>
          import('./features/receivables-history/receivables-history.component').then(
            (m) => m.ReceivablesHistoryComponent,
          ),
      },
      {
        path: 'settings',
        data: { title: 'Mais' },
        loadComponent: () =>
          import('./features/settings-menu/settings-menu.component').then(
            (m) => m.SettingsMenuComponent,
          ),
      },
      {
        path: 'settings/categories',
        data: { title: 'Categorias' },
        loadComponent: () =>
          import('./features/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        path: 'settings/people',
        data: { title: 'Pessoas' },
        loadComponent: () =>
          import('./features/people/people.component').then((m) => m.PeopleComponent),
      },
      {
        path: 'settings/incomes',
        data: { title: 'Receitas' },
        loadComponent: () =>
          import('./features/receitas/receitas.component').then((m) => m.ReceitasComponent),
      },
      {
        path: 'settings/bills',
        data: { title: 'Contas' },
        loadComponent: () =>
          import('./features/bills/bills.component').then((m) => m.BillsComponent),
      },
      {
        path: 'settings/bills/history',
        data: { title: 'Histórico da conta' },
        loadComponent: () =>
          import('./features/bill-history/bill-history.component').then(
            (m) => m.BillHistoryComponent,
          ),
      },
      {
        path: 'settings/receivables/shared',
        data: { title: 'Compartilhamento' },
        loadComponent: () =>
          import('./features/shared-link/shared-link.component').then(
            (m) => m.SharedLinkComponent,
          ),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
