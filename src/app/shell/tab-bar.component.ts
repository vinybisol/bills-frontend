import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** One destination rendered in the bottom tab bar. */
interface TabBarItem {
  readonly label: string;
  readonly link: string;
}

/**
 * Bottom tab bar for the authenticated area. Presentational only: each item
 * is a `routerLink` and the active state is delegated to Angular's own
 * `routerLinkActive` directive (default non-exact matching), so "A receber"
 * stays highlighted on `/receivables/history` and "Mais" stays highlighted on
 * any `/settings/*` child without any hand-rolled URL comparison.
 */
@Component({
  selector: 'app-tab-bar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './tab-bar.component.html',
  styleUrl: './tab-bar.component.scss',
})
export class TabBarComponent {
  readonly items: readonly TabBarItem[] = [
    { label: 'Dashboard', link: '/dashboard' },
    { label: 'Lançamentos', link: '/entries' },
    { label: 'A receber', link: '/receivables' },
    { label: 'Mais', link: '/settings' },
  ];
}
