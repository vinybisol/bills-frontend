import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Response shape of the authenticated `GET /health` endpoint. */
export interface HealthResponse {
  app_user: { id: string };
}

/**
 * Authenticated user profile returned by `GET /me`.
 * `name`/`email` are optional so the UI degrades gracefully if the backend
 * omits them; see AuthShellComponent for the display fallback.
 */
export interface UserProfile {
  id: string;
  name?: string;
  email?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  /** Calls the authenticated health endpoint (token added by authInterceptor). */
  getHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(`${this.baseUrl}/health`);
  }

  /** Fetches the authenticated user's profile (token added by authInterceptor). */
  getMe(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/me`);
  }
}
