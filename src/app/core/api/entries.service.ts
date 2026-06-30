import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** A bill entry for a specific month. */
export interface BillEntry {
  id: string;
  billId: string;
  name: string;
  category: string;
  plannedAmount: number;
  actualAmount: number | null;
  splitRatio: number;
  person: string | null;
  effectiveAmount: number;
  myShare: number;
  receivable: boolean;
  paid: boolean;
  paidDate: string | null;
  received: boolean;
  receivedDate: string | null;
}

/** An income entry for a specific month. */
export interface IncomeEntry {
  id: string;
  incomeId: string;
  name: string;
  plannedAmount: number;
  actualAmount: number | null;
  effectiveAmount: number;
  received: boolean;
  receivedDate: string | null;
}

/** Aggregated totals for a month. */
export interface MonthTotals {
  billsPlanned: number;
  billsEffective: number;
  myShare: number;
  receivable: number;
  incomesPlanned: number;
  incomesEffective: number;
  saldoPrevisto: number;
  saldoReal: number;
}

/** Full monthly entries response. */
export interface MonthEntries {
  year: number;
  month: number;
  bills: BillEntry[];
  incomes: IncomeEntry[];
  totals: MonthTotals;
}

/**
 * Fetches monthly entries (bills and incomes) for a given year/month.
 * The Firebase ID token is attached by authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class EntriesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/entries`;

  getEntries(year: number, month: number): Observable<MonthEntries> {
    return this.http.get<MonthEntries>(this.baseUrl, {
      params: { year: year.toString(), month: month.toString() },
    });
  }
}
