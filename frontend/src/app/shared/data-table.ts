import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, effect, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusBadge } from './status-badge';

export interface Column<T> {
  key: keyof T & string;
  label: string;
  kind?: 'text' | 'number' | 'money' | 'date' | 'status';
  /** Converts the value before it is shown and sorted. */
  value?: (row: T) => string | number;
  /** Short warning shown after the value, such as "Delayed". */
  flag?: (row: T) => string | null;
}

/** Sortable, paged table used by every list page. The first column links to the record. */
@Component({
  selector: 'app-data-table',
  imports: [CurrencyPipe, DatePipe, RouterLink, StatusBadge],
  templateUrl: './data-table.html',
})
export class DataTable<T extends object> {
  readonly columns = input.required<Column<T>[]>();
  readonly rows = input.required<T[]>();
  readonly caption = input.required<string>();
  readonly link = input.required<(row: T) => (string | number)[]>();
  readonly pageSize = input(10);

  protected readonly sortKey = signal<string | null>(null);
  protected readonly ascending = signal(true);
  protected readonly page = signal(0);

  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.rows().length / this.pageSize())));
  protected readonly visible = computed(() => {
    const column = this.columns().find((c) => c.key === this.sortKey());
    const rows = [...this.rows()];
    if (column) {
      const direction = this.ascending() ? 1 : -1;
      rows.sort((a, b) => direction * this.compare(this.cell(a, column), this.cell(b, column)));
    }
    const start = this.page() * this.pageSize();
    return rows.slice(start, start + this.pageSize());
  });

  constructor() {
    // A new search can return fewer rows than the current page starts at.
    effect(() => {
      if (this.page() >= this.pageCount()) {
        this.page.set(0);
      }
    });
  }

  protected sortBy(key: string): void {
    if (this.sortKey() === key) {
      this.ascending.update((value) => !value);
    } else {
      this.sortKey.set(key);
      this.ascending.set(true);
    }
    this.page.set(0);
  }

  protected ariaSort(key: string): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) {
      return 'none';
    }
    return this.ascending() ? 'ascending' : 'descending';
  }

  protected cell(row: T, column: Column<T>): string | number {
    return column.value ? column.value(row) : (row[column.key] as string | number);
  }

  protected isRight(column: Column<T>): boolean {
    return column.kind === 'money' || column.kind === 'number';
  }

  private compare(a: string | number, b: string | number): number {
    return typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
  }
}
