import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type Filters = Record<string, string | number | boolean | null | undefined>;

/**
 * Shared GET, POST, PUT and DELETE calls. Each resource has its own service that extends this
 * class with its types, so every HTTP call in the application goes through these methods.
 */
export abstract class CrudService<T, TRequest> {
  protected readonly http = inject(HttpClient);
  protected readonly url: string;

  protected constructor(resource: string) {
    this.url = `${environment.apiUrl}/${resource}`;
  }

  list(filters: Filters = {}): Observable<T[]> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    }
    return this.http.get<T[]>(this.url, { params });
  }

  get(id: number): Observable<T> {
    return this.http.get<T>(`${this.url}/${id}`);
  }

  create(body: TRequest): Observable<T> {
    return this.http.post<T>(this.url, body);
  }

  update(id: number, body: TRequest): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

/** Adds the status change used by requisitions, quotations and purchase orders. */
export abstract class WorkflowService<T, TRequest, TStatus> extends CrudService<T, TRequest> {
  changeStatus(id: number, status: TStatus): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}/status`, { status });
  }
}
