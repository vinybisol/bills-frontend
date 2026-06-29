import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** An income source (receita) the user tracks. */
export interface Receita {
  id: string;
  name: string;
  kind: 'recurring' | 'one_off';
  defaultAmount: number;
  active: boolean;
}

/** Writable fields when creating or editing a receita. */
export interface ReceitaInput {
  name: string;
  kind: 'recurring' | 'one_off';
  defaultAmount: number;
}

/**
 * CRUD for receitas (incomes). The Firebase ID token is attached by authInterceptor,
 * so every call here is already authenticated.
 *
 * Contract:
 * - `GET    /incomes`      → only active receitas
 * - `POST   /incomes`      → created receita
 * - `PUT    /incomes/:id`  → updated receita
 * - `DELETE /incomes/:id`  → soft delete (server flips `active` to false)
 */
@Injectable({ providedIn: 'root' })
export class ReceitasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/incomes`;

  /** Lists active receitas. */
  list(): Observable<Receita[]> {
    return this.http.get<Receita[]>(this.baseUrl);
  }

  /** Creates a new receita. */
  create(input: ReceitaInput): Observable<Receita> {
    return this.http.post<Receita>(this.baseUrl, input);
  }

  /** Updates an existing receita. */
  update(id: string, input: ReceitaInput): Observable<Receita> {
    return this.http.put<Receita>(`${this.baseUrl}/${id}`, input);
  }

  /** Soft-deletes (deactivates) a receita. */
  deactivate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
