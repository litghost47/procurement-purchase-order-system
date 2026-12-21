import { DestroyRef, Directive, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup } from '@angular/forms';
import { Observable, Subject, catchError, debounceTime, merge, of, startWith, switchMap, tap } from 'rxjs';
import { errorMessage } from '../core/api-error';

/** Search, filter, loading and error handling shared by the five list pages. */
@Directive()
export abstract class ListPage<T> implements OnInit {
  readonly filters = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    status: new FormControl('', { nonNullable: true }),
  });
  readonly rows = signal<T[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  private readonly reload = new Subject<void>();
  private readonly destroyRef = inject(DestroyRef);

  protected abstract fetch(search: string, status: string): Observable<T[]>;

  ngOnInit(): void {
    merge(this.filters.valueChanges.pipe(debounceTime(250)), this.reload)
      .pipe(
        startWith(null),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(() => {
          const { search, status } = this.filters.getRawValue();
          return this.fetch(search.trim(), status).pipe(
            catchError((error: unknown) => {
              this.error.set(errorMessage(error));
              return of([]);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((rows) => {
        this.rows.set(rows);
        this.loading.set(false);
      });
  }

  refresh(): void {
    this.reload.next();
  }

  get filtered(): boolean {
    const { search, status } = this.filters.getRawValue();
    return search.trim() !== '' || status !== '';
  }

  clearFilters(): void {
    this.filters.reset();
  }
}
