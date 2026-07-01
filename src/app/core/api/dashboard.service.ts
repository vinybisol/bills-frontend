import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Aggregated totals for a month's dashboard. */
export interface DashboardMonthSummary {
  plannedExpense: number;
  actualExpense: number;
  plannedIncome: number;
  actualIncome: number;
  saldoPrevisto: number;
  saldoReal: number;
  billsPaid: number;
  billsTotal: number;
  incomesReceived: number;
  incomesTotal: number;
}

/** Planned vs actual (my share) for a single category, in a given month. */
export interface DashboardMonthCategory {
  categoryId: string;
  category: string;
  plannedMyShare: number;
  actualMyShare: number;
  diff: number;
}

/** Full month dashboard response. */
export interface DashboardMonth {
  year: number;
  month: number;
  summary: DashboardMonthSummary;
  byCategory: DashboardMonthCategory[];
}

/** Planned vs actual totals for a single month within a year's dashboard. */
export interface DashboardYearMonth {
  month: number;
  plannedExpense: number;
  actualExpense: number;
  plannedIncome: number;
  actualIncome: number;
  saldoPrevisto: number;
  saldoReal: number;
}

/** Planned vs actual (my share) for a single category, across a year. */
export interface DashboardYearCategory {
  categoryId: string;
  category: string;
  plannedMyShare: number;
  actualMyShare: number;
}

/** Year totals for the dashboard. */
export interface DashboardYearTotals {
  plannedExpense: number;
  actualExpense: number;
  plannedIncome: number;
  actualIncome: number;
  saldoPrevisto: number;
  saldoReal: number;
}

/** Full year dashboard response. */
export interface DashboardYear {
  year: number;
  months: DashboardYearMonth[];
  byCategory: DashboardYearCategory[];
  totals: DashboardYearTotals;
}

/**
 * Fetches dashboard summaries (month and year views). The Firebase ID token
 * is attached by authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/dashboard`;

  /** Fetches the summary and per-category breakdown for a single month. */
  getMonth(year: number, month: number): Observable<DashboardMonth> {
    return this.http.get<DashboardMonth>(`${this.baseUrl}/month`, {
      params: { year: year.toString(), month: month.toString() },
    });
  }

  /** Fetches the 12-month breakdown, per-category totals, and totals for a full year. */
  getYear(year: number): Observable<DashboardYear> {
    return this.http.get<DashboardYear>(`${this.baseUrl}/year`, {
      params: { year: year.toString() },
    });
  }
}
