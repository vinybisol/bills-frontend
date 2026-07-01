import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** The allowed bill kinds. */
export type BillKind = 'recurring' | 'one_off';

/** A bill the user tracks. */
export interface Bill {
  id: string;
  name: string;
  categoryId: string;
  kind: BillKind;
  defaultAmount: number;
  splitRatio: number;
  personId: string | null;
  active: boolean;
}

/** Writable fields when creating or editing a bill. */
export interface BillInput {
  name: string;
  categoryId: string;
  kind: BillKind;
  defaultAmount: number;
  splitRatio: number;
  personId: string | null;
}

/**
 * CRUD for bills. The Firebase ID token is attached by authInterceptor,
 * so every call here is already authenticated.
 *
 * Contract:
 * - `GET    /bills`      → only active bills
 * - `POST   /bills`      → created bill
 * - `PUT    /bills/:id`  → updated bill
 * - `DELETE /bills/:id`  → soft delete (server flips `active` to false)
 */
@Injectable({ providedIn: 'root' })
export class BillsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/bills`;
  private readonly recalculateBaseUrl = `${environment.apiBaseUrl}/api/bills`;

  /** Lists active bills. */
  list(): Observable<Bill[]> {
    return this.http.get<Bill[]>(this.baseUrl);
  }

  /** Creates a new bill. */
  create(input: BillInput): Observable<Bill> {
    return this.http.post<Bill>(this.baseUrl, input);
  }

  /** Updates an existing bill. */
  update(id: string, input: BillInput): Observable<Bill> {
    return this.http.put<Bill>(`${this.baseUrl}/${id}`, input);
  }

  /** Soft-deletes (deactivates) a bill. */
  deactivate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** Propagates a new amount to all unpaid entries from a given month forward. */
  recalculate(billId: string, fromYear: number, fromMonth: number, newAmount: number): Observable<RecalculateResult> {
    return this.http.post<RecalculateResult>(`${this.recalculateBaseUrl}/${billId}/recalculate`, {
      fromYear,
      fromMonth,
      newAmount,
    });
  }
}

/** Response returned by POST /bills/{id}/recalculate. */
export interface RecalculateResult {
  billId: number;
  updatedEntries: number;
  skippedPaid: number;
  newDefaultAmount: number;
}
