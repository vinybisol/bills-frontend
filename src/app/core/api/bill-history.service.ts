import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** The variation of a bill-history item's effective amount vs. the previous period. */
export interface BillHistoryVariation {
  abs: number;
  pct: number | null;
}

/** A single monthly item in a bill's history. */
export interface BillHistoryItem {
  year: number;
  month: number;
  plannedAmount: number;
  actualAmount: number | null;
  effective: number;
  myShare: number;
  paid: boolean;
  paidDate: string | null;
  /** `null` for the first item in the series — there is no previous period to compare to. */
  variation: BillHistoryVariation | null;
}

/** Aggregated totals for a bill's history, computed over the filtered slice. */
export interface BillHistorySummary {
  avgEffective: number;
  minEffective: number;
  maxEffective: number;
  totalPaidMyShare: number;
}

/** Full bill-history response: template header, aggregates, and chronological items. */
export interface BillHistory {
  billId: string;
  name: string;
  category: string;
  splitRatio: number;
  person: string | null;
  summary: BillHistorySummary;
  items: BillHistoryItem[];
}

/** Filters for querying a bill's history. All period bounds are optional; omitted = no bound. */
export interface BillHistoryQuery {
  billId: string;
  fromYear?: number;
  fromMonth?: number;
  toYear?: number;
  toMonth?: number;
}

/**
 * Fetches a bill template's monthly history — its evolution over time, with
 * per-item variation and period aggregates. The Firebase ID token is attached
 * by authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class BillHistoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/bills`;

  /** Fetches a bill's history, optionally narrowed to a period window. */
  getHistory(query: BillHistoryQuery): Observable<BillHistory> {
    let params = new HttpParams();
    if (query.fromYear != null) params = params.set('fromYear', query.fromYear.toString());
    if (query.fromMonth != null) params = params.set('fromMonth', query.fromMonth.toString());
    if (query.toYear != null) params = params.set('toYear', query.toYear.toString());
    if (query.toMonth != null) params = params.set('toMonth', query.toMonth.toString());

    return this.http.get<BillHistory>(`${this.baseUrl}/${query.billId}/history`, { params });
  }
}
