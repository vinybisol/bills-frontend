import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, type Observable } from 'rxjs';
import { API_V1_BASE_URL } from './api-base-url';

/** A shareable read-only link that lets a person see what they owe. */
export interface PersonAccessLink {
  id: number;
  personName: string;
  expiresAt: string | null;
  revokeAt: string | null;
}

/** Payload to create an access link. `expiresAt` null = never expires. */
export interface PersonAccessLinkInput {
  personId: number;
  expiresAt: string | null;
}

/** Creation result. The plain `token` is only returned once, right here. */
export interface CreatedPersonAccessLink {
  token: string;
}

/**
 * Access links for sharing receivables with a person.
 *
 * Contract:
 * - `GET  /api/v1/persons/access-links`             → links (204 when empty)
 * - `POST /api/v1/persons/access-links`             → {token}; 400 invalid expiry, 404 person, 409 duplicate
 * - `PUT  /api/v1/persons/access-links/:id/revoke`  → 204
 */
@Injectable({ providedIn: 'root' })
export class SharedReceivablesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_V1_BASE_URL}/persons/access-links`;

  /** Lists the owner's access links (empty array on 204). */
  list(): Observable<PersonAccessLink[]> {
    return this.http.get<PersonAccessLink[] | null>(this.baseUrl).pipe(map((links) => links ?? []));
  }

  /** Creates a link and returns the one-time token. */
  create(input: PersonAccessLinkInput): Observable<CreatedPersonAccessLink> {
    return this.http.post<CreatedPersonAccessLink>(this.baseUrl, input);
  }

  /** Revokes a link (idempotent on the server). */
  revoke(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/revoke`, {});
  }
}
