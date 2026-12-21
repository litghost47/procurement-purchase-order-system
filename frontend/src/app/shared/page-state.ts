import { Component, input, output } from '@angular/core';

/** Loading and error states shared by all pages. */
@Component({
  selector: 'app-page-state',
  template: `
    @if (error()) {
      <div class="notice notice-error" role="alert">
        <p>{{ error() }}</p>
        <button type="button" class="btn btn-sm btn-outline-secondary" (click)="retry.emit()">Try again</button>
      </div>
    } @else if (loading()) {
      <div class="loading" role="status">
        <span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Loading
      </div>
    }
  `,
})
export class PageState {
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly retry = output<void>();
}
