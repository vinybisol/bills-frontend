import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Result returned by the annual projection endpoint. */
export interface ProjectionResult {
  year: number;
  billEntriesCreated: number;
  incomeEntriesCreated: number;
  skipped: number;
}

/**
 * Calls the annual projection endpoint (POST /api/projection/{year}).
 * The operation is idempotent: existing entries are skipped, not overwritten.
 * The Firebase ID token is attached by authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class ProjectionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/projection`;

  /** Generates bill and income entries for every month of the given year. */
  generateYear(year: number): Observable<ProjectionResult> {
    return this.http.post<ProjectionResult>(`${this.baseUrl}/${year}`, null);
  }
}
