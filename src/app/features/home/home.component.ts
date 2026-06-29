import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService, type UserProfile } from '../../core/api/api.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly profile = signal<UserProfile | null>(null);
  readonly error = signal<string | null>(null);
  readonly loading = signal(true);

  /** Best available label for the signed-in user. */
  readonly displayName = computed(() => {
    const profile = this.profile();
    return profile?.name ?? profile?.email ?? 'Usuário';
  });

  constructor() {
    this.loadProfile();
  }

  private loadProfile(): void {
    this.api.getMe().subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao carregar seu perfil.');
        this.loading.set(false);
      },
    });
  }

  async logout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/login']);
  }
}
