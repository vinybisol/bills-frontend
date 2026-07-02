import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { API_V1_BASE_URL } from './api-base-url';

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
  /** Split amount still pending receipt. `received + receivable` = total owed this month. */
  receivable: number;
  /** Split amount already marked as received. */
  received: number;
  incomesPlanned: number;
  /** Sum of all income entries' effective amount, including unreceived ones (falls back to planned). */
  incomesEffective: number;
  /** Sum of effective amount for income entries actually marked as received. Use this for "Receitas recebidas". */
  incomesReceived: number;
  /** @deprecated Alias of `saldoPrevistoOtimista`. */
  saldoPrevisto: number;
  /** @deprecated Alias of `saldoRealizado`. */
  saldoReal: number;
  /** Split amount still pending receipt. Same value as `receivable`. */
  receivablePending: number;
  /** Split amount already received. Same value as `received`. */
  receivableReceived: number;
  /** Full (not split) effective amount of bills already paid. */
  paidFull: number;
  /** Planned balance assuming everyone pays what they owe: incomesPlanned − myShare. */
  saldoPrevistoOtimista: number;
  /** Planned balance assuming nobody pays the pending receivable: saldoPrevistoOtimista − receivablePending. */
  saldoPrevistoPiorCaso: number;
  /** Cash balance: what actually came in minus what actually went out (full value). */
  saldoRealizado: number;
}

/** Full monthly entries response. */
export interface MonthEntries {
  year: number;
  month: number;
  bills: BillEntry[];
  incomes: IncomeEntry[];
  totals: MonthTotals;
}

/** Input for creating a one-off bill entry. */
export interface CreateBillEntryInput {
  billId: string;
  year: number;
  month: number;
  plannedAmount: number;
}

/** Input for creating a one-off income entry. */
export interface CreateIncomeEntryInput {
  incomeId: string;
  year: number;
  month: number;
  plannedAmount: number;
}

/**
 * Fetches and mutates monthly entries (bills and incomes).
 * The Firebase ID token is attached by authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class EntriesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_V1_BASE_URL}/entries`;

  getEntries(year: number, month: number): Observable<MonthEntries> {
    return this.http.get<MonthEntries>(this.baseUrl, {
      params: { year: year.toString(), month: month.toString() },
    });
  }

  /** Creates a one-off bill entry for the given month. Returns 409 if the entry already exists. */
  createBillEntry(input: CreateBillEntryInput): Observable<BillEntry> {
    return this.http.post<BillEntry>(`${this.baseUrl}/bill`, input);
  }

  /** Creates a one-off income entry for the given month. Returns 409 if the entry already exists. */
  createIncomeEntry(input: CreateIncomeEntryInput): Observable<IncomeEntry> {
    return this.http.post<IncomeEntry>(`${this.baseUrl}/income`, input);
  }

  /** Deletes an unpaid bill entry. Returns 409 if the entry is paid (immutable). */
  deleteBillEntry(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/bill/${id}`);
  }

  /** Deletes an unreceived income entry. Returns 409 if the entry is received (immutable). */
  deleteIncomeEntry(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/income/${id}`);
  }

  /** Marks a bill entry as paid. actualAmount defaults to plannedAmount on the server if omitted. */
  payBillEntry(id: string, actualAmount?: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/bill/${id}/pay`, { actualAmount });
  }

  /** Reverses a prior pay, unfreezing the entry for editing. */
  unpayBillEntry(id: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/bill/${id}/unpay`, {});
  }

  /** Updates plannedAmount and/or actualAmount of an unpaid bill entry. Returns 409 if frozen. */
  patchBillEntry(id: string, body: { plannedAmount?: number; actualAmount?: number }): Observable<BillEntry> {
    return this.http.patch<BillEntry>(`${this.baseUrl}/bill/${id}`, body);
  }

  /** Marks an income entry as received. actualAmount defaults to plannedAmount on the server if omitted. */
  receiveIncomeEntry(id: string, actualAmount?: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/income/${id}/receive`, { actualAmount });
  }

  /** Reverses a prior receive, unfreezing the entry for editing. */
  unreceiveIncomeEntry(id: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/income/${id}/unreceive`, {});
  }

  /** Updates plannedAmount and/or actualAmount of an unreceived income entry. Returns 409 if frozen. */
  patchIncomeEntry(id: string, body: { plannedAmount?: number; actualAmount?: number }): Observable<IncomeEntry> {
    return this.http.patch<IncomeEntry>(`${this.baseUrl}/income/${id}`, body);
  }
}
