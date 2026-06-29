import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** The allowed income kinds. */
export type IncomeKind = 'recurring' | 'one_off';

/** An income source the user tracks. */
export interface Income {
  id: string;
  name: string;
  kind: IncomeKind;
  defaultAmount: number;
  active: boolean;
}

/** Writable fields when creating or editing an income. */
export interface IncomeInput {
  name: string;
  kind: IncomeKind;
  defaultAmount: number;
}

/**
 * CRUD for incomes. The Firebase ID token is attached by authInterceptor,
 * so every call here is already authenticated.
 *
 * Contract:
 * - `GET    /incomes`      → only active incomes
 * - `POST   /incomes`      → created income
 * - `PUT    /incomes/:id`  → updated income
 * - `DELETE /incomes/:id`  → soft delete (server flips `active` to false)
 */
@Injectable({ providedIn: 'root' })
export class ReceitasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/incomes`;

  /** Lists active incomes. */
  list(): Observable<Income[]> {
    return this.http.get<Income[]>(this.baseUrl);
  }

  /** Creates a new income. */
  create(input: IncomeInput): Observable<Income> {
    return this.http.post<Income>(this.baseUrl, input);
  }

  /** Updates an existing income. */
  update(id: string, input: IncomeInput): Observable<Income> {
    return this.http.put<Income>(`${this.baseUrl}/${id}`, input);
  }

  /** Soft-deletes (deactivates) an income. */
  deactivate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
