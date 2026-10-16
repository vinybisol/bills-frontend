import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { API_V1_BASE_URL } from './api-base-url';
import { Observable } from 'rxjs';

interface PersonAccessLink {
    id: number,
    personName: string,
    expiresAt: string | null,
    revokeAt: string | null
}

interface CreatePersonAccessLink {
    personId: number,
    expiresAt: string | null
}

@Service()
export class SharedReceivablesService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${API_V1_BASE_URL}/persons/access-links`;

    list(): Observable<PersonAccessLink[]> {
        return this.http.get<PersonAccessLink[]>(this.baseUrl);
    }

    create(personAccessLink: CreatePersonAccessLink): Observable<PersonAccessLink> {
        return this.http.post<PersonAccessLink>(this.baseUrl, personAccessLink);
    }

    revoke(id: number): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/${id}/revoke`, {});
    }
}
