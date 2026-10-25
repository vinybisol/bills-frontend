import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { API_V1_BASE_URL } from './api-base-url';
import { Observable } from 'rxjs';

/** Full receivables-by-month response. */
export interface SharedReceivablesMonth {
    year: number;
    month: number;
    byPerson: SharedReceivablePerson[];
    totalPendenteGeral: number;
}
/** Aggregated receivable totals and items for one person, in a given month. */
export interface SharedReceivablePerson {
    personId: string;
    name: string;
    totalDevido: number;
    jaRecebido: number;
    pendente: number;
    items: SharedReceivableItem[];
}
/** A single receivable item (a bill's receivable share owed by a person, in a given month). */
export interface SharedReceivableItem {
    entryId: string;
    bill: string;
    receivable: number;
    received: boolean;
}

@Service()
export class SharedReceivablesService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${API_V1_BASE_URL}/bills/shared?token=`;

    getByToken(token: string): Observable<SharedReceivablesMonth> {
        return this.http.get<SharedReceivablesMonth>(`${this.baseUrl}${token}`)
    }
}
