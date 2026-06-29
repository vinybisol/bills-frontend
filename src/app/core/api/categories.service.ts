import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** A spending category (molde) the user groups bills under. */
export interface Category {
  id: string;
  name: string;
  active: boolean;
}

/** Writable fields when creating or editing a category. */
export interface CategoryInput {
  name: string;
}

/**
 * CRUD for categories. The Firebase ID token is attached by authInterceptor,
 * so every call here is already authenticated.
 *
 * Contract:
 * - `GET    /categories`      → only active categories
 * - `POST   /categories`      → created category
 * - `PATCH  /categories/:id`  → updated category
 * - `DELETE /categories/:id`  → soft delete (server flips `active` to false)
 */
@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/categories`;

  /** Lists active categories. */
  list(): Observable<Category[]> {
    return this.http.get<Category[]>(this.baseUrl);
  }

  /** Creates a new category. */
  create(input: CategoryInput): Observable<Category> {
    return this.http.post<Category>(this.baseUrl, input);
  }

  /** Updates an existing category. */
  update(id: string, input: CategoryInput): Observable<Category> {
    return this.http.patch<Category>(`${this.baseUrl}/${id}`, input);
  }

  /** Soft-deletes (deactivates) a category. */
  deactivate(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
