import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type ActivatedRouteSnapshot, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { ApiService, type UserProfile } from '../core/api/api.service';
import { TabBarComponent } from './tab-bar.component';

/**
 * Reads the current screen title from route `data`, walking down to the
 * deepest activated route since Angular nests one `ActivatedRoute` per
 * matched URL segment (e.g. `/receivables/history` has its own child route
 * under `/receivables`).
 *
 * Reads from `Router.routerState.snapshot` (the full, already-resolved route
 * tree for the in-flight/current navigation) rather than this component's own
 * injected `ActivatedRoute` — the latter's `firstChild` isn't guaranteed to
 * have its `snapshot` populated yet at the point `AuthShellComponent` itself
 * is being constructed, since child outlets activate after the parent.
 */
function deepestTitle(root: ActivatedRouteSnapshot): string {
  let current = root;
  let title = current.data['title'] as string | undefined;
  while (current.firstChild) {
    current = current.firstChild;
    title = (current.data['title'] as string | undefined) ?? title;
  }
  return title ?? 'Orçamento Pessoal';
}

/**
 * Shell for the authenticated area: header (screen title + signed-in user
 * name) + routed content + bottom tab bar. Hosted once by the auth-guarded
 * route group in `app.routes.ts`, wrapping every authenticated screen.
 */
@Component({
  selector: 'app-auth-shell',
  imports: [RouterOutlet, TabBarComponent],
  templateUrl: './auth-shell.component.html',
  styleUrl: './auth-shell.component.scss',
})
export class AuthShellComponent {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly profile = signal<UserProfile | null>(null);

  /** Current screen title, updated on every completed navigation. */
  readonly title = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => deepestTitle(this.router.routerState.snapshot.root)),
    ),
    { initialValue: deepestTitle(this.router.routerState.snapshot.root) },
  );

  /** Best available label for the signed-in user. */
  readonly displayName = computed(() => {
    const profile = this.profile();
    return profile?.name ?? profile?.email ?? 'Usuário';
  });

  constructor() {
    this.api.getMe().subscribe({
      next: (profile) => this.profile.set(profile),
      error: () => this.profile.set(null),
    });
  }
}
