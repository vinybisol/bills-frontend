import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** A single receivable item (a bill's receivable share owed by a person, in a given month). */
export interface ReceivableItem {
  entryId: string;
  bill: string;
  receivable: number;
  received: boolean;
}

/** Aggregated receivable totals and items for one person, in a given month. */
export interface ReceivablePerson {
  personId: string;
  name: string;
  totalDevido: number;
  jaRecebido: number;
  pendente: number;
  items: ReceivableItem[];
}

/** Full receivables-by-month response. */
export interface ReceivablesMonth {
  year: number;
  month: number;
  byPerson: ReceivablePerson[];
  totalPendenteGeral: number;
}

/** Input for marking a receivable entry as received. */
export interface MarkReceivedInput {
  receivedDate?: string;
}

/** Input for marking several receivable entries as received in one call. */
export interface MarkBatchInput {
  entryIds: string[];
  receivedDate?: string;
}

/** Result of a batch mark-as-received operation. */
export interface MarkBatchResult {
  marked: number;
}

/** A single item in a person's receivable history. */
export interface ReceivableHistoryItem {
  entryId: string;
  bill: string;
  year: number;
  month: number;
  receivable: number;
  received: boolean;
  receivedDate: string | null;
}

/** Totals for a person's receivable history slice. */
export interface ReceivableHistoryTotals {
  totalDevido: number;
  totalRecebido: number;
  totalPendente: number;
}

/** Full receivables-history response for one person. */
export interface ReceivablesHistory {
  personId: string;
  name: string;
  totals: ReceivableHistoryTotals;
  items: ReceivableHistoryItem[];
}

/** Filters for querying a person's receivables history. */
export interface ReceivablesHistoryQuery {
  personId: string;
  fromYear: number;
  fromMonth: number;
  toYear: number;
  toMonth: number;
  status?: 'all' | 'received' | 'pending';
}

/**
 * Fetches and mutates the "a receber" (receivables) panel — who owes what for
 * shared bills, and their payment/receiving history. The Firebase ID token is
 * attached by authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class ReceivablesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/receivables`;

  /** Fetches the receivables panel for a given month, grouped by person. */
  getMonth(year: number, month: number): Observable<ReceivablesMonth> {
    return this.http.get<ReceivablesMonth>(`${this.baseUrl}/month`, {
      params: { year: year.toString(), month: month.toString() },
    });
  }

  /** Marks a single receivable entry as received. `receivedDate` defaults to today on the server if omitted. */
  mark(entryId: string, receivedDate?: string): Observable<void> {
    const body: MarkReceivedInput = receivedDate ? { receivedDate } : {};
    return this.http.post<void>(`${this.baseUrl}/${entryId}/mark`, body);
  }

  /** Reverses a prior mark, returning the entry to pending. */
  unmark(entryId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${entryId}/unmark`, {});
  }

  /** Marks several receivable entries as received in a single call. */
  markBatch(entryIds: string[], receivedDate?: string): Observable<MarkBatchResult> {
    const body: MarkBatchInput = receivedDate ? { entryIds, receivedDate } : { entryIds };
    return this.http.post<MarkBatchResult>(`${this.baseUrl}/mark-batch`, body);
  }

  /** Fetches a person's receivable history across a period, optionally filtered by status. */
  getHistory(query: ReceivablesHistoryQuery): Observable<ReceivablesHistory> {
    let params = new HttpParams()
      .set('personId', query.personId)
      .set('fromYear', query.fromYear.toString())
      .set('fromMonth', query.fromMonth.toString())
      .set('toYear', query.toYear.toString())
      .set('toMonth', query.toMonth.toString());
    if (query.status) {
      params = params.set('status', query.status);
    }
    return this.http.get<ReceivablesHistory>(`${this.baseUrl}/history`, { params });
  }
}
