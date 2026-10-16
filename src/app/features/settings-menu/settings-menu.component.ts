import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ThemePreference, ThemeService } from '../../core/theme/theme.service';

/** One destination listed in the "Mais" menu. */
interface SettingsMenuItem {
  readonly label: string;
  readonly link: string;
}

/** One choice of the theme picker. */
interface ThemeOption {
  readonly label: string;
  readonly value: ThemePreference;
}

/**
 * "Mais" screen: groups the 4 registry CRUDs, access-link sharing, the theme
 * picker and logout, since they don't fit in the tab bar without cluttering it.
 * Reached via the tab bar's "Mais" item (`/settings`).
 */
@Component({
  selector: 'app-settings-menu',
  imports: [RouterLink],
  templateUrl: './settings-menu.component.html',
  styleUrl: './settings-menu.component.scss',
})
export class SettingsMenuComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly theme = inject(ThemeService);

  readonly themeOptions: readonly ThemeOption[] = [
    { label: 'Claro', value: 'light' },
    { label: 'Escuro', value: 'dark' },
    { label: 'Sistema', value: 'system' },
  ];

  readonly items: readonly SettingsMenuItem[] = [
    { label: 'Categorias', link: '/settings/categories' },
    { label: 'Pessoas', link: '/settings/people' },
    { label: 'Receitas', link: '/settings/incomes' },
    { label: 'Contas', link: '/settings/bills' },
    { label: 'Compartilhamento', link: '/settings/receivables/shared' },
  ];

  async logout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/login']);
  }
}
