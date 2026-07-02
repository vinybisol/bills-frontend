import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { API_V1_BASE_URL } from './api-base-url';

/** A person the user shares bills with or tracks debts for. */
export interface Person {
  id: string;
  name: string;
  active: boolean;
}

/** Writable fields when creating or editing a person. */
export interface PersonInput {
  name: string;
}

/**
 * CRUD for people. The Firebase ID token is attached by authInterceptor,
 * so every call here is already authenticated.
 *
 * Contract:
 * - `GET    /api/v1/persons`      → only active people
 * - `POST   /api/v1/persons`      → created person
 * - `PUT    /api/v1/persons/:id`  → updated person
 * - `DELETE /api/v1/persons/:id`  → soft delete (server flips `active` to false)
 */
@Injectable({ providedIn: 'root' })
export class PeopleService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_V1_BASE_URL}/persons`;

  /** Lists active people. */
  list(): Observable<Person[]> {
    return this.http.get<Person[]>(this.baseUrl);
  }

  /** Creates a new person. */
  create(input: PersonInput): Observable<Person> {
    return this.http.post<Person>(this.baseUrl, input);
  }

  /** Updates an existing person. */
  update(id: string, input: PersonInput): Observable<Person> {
    return this.http.put<Person>(`${this.baseUrl}/${id}`, input);
  }

  /** Soft-deletes (deactivates) a person. */
  deactivate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
