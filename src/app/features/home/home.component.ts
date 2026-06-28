import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api/api.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly appUserId = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly loading = signal(true);

  constructor() {
    this.loadHealth();
  }

  private loadHealth(): void {
    this.api.getHealth().subscribe({
      next: (res) => {
        this.appUserId.set(res.app_user.id);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Falha ao consultar /health.');
        this.loading.set(false);
      },
    });
  }

  async logout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/login']);
  }
}
