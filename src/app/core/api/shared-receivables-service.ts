import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { API_V1_BASE_URL } from './api-base-url';
import type { ReceivablesMonth } from './receivables.service';

/** Request header carrying the share link token (kept out of the URL/query string). */
export const SHARE_TOKEN_HEADER = 'X-Share-Token';

/**
 * Read-only receivables of the current month for the person a shared link points to.
 *
 * Contract (anonymous, no Firebase token required):
 * - `GET /api/v1/bills/shared` with the `X-Share-Token` header → 200 {@link ReceivablesMonth}
 *   restricted to the link's person; 400 malformed/invalid token, 403 expired or revoked link,
 *   404 unknown link. The token travels in a header, never in the URL, so it is not captured by
 *   server access logs or browser history.
 */
@Injectable({ providedIn: 'root' })
export class SharedReceivablesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_V1_BASE_URL}/bills/shared`;

  getByToken(token: string): Observable<ReceivablesMonth> {
    return this.http.get<ReceivablesMonth>(this.baseUrl, {
      headers: { [SHARE_TOKEN_HEADER]: token },
    });
  }
}

