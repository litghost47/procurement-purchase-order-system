import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty">
      @if (filtered()) {
        <p>Nothing matches this search.</p>
        <button type="button" class="btn btn-outline-secondary" (click)="clear.emit()">Clear search and filter</button>
      } @else {
        <p>{{ message() }}</p>
        <ng-content />
      }
    </div>
  `,
})
export class EmptyState {
  readonly message = input.required<string>();
  readonly filtered = input(false);
  readonly clear = output<void>();
}
