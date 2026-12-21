import { Component, computed, input } from '@angular/core';
import { statusLabel } from '../core/status-labels';

@Component({
  selector: 'app-status-badge',
  template: `<span class="status" [class]="'status-' + tone()">{{ text() }}</span>`,
})
export class StatusBadge {
  readonly status = input.required<string>();

  protected readonly text = computed(() => statusLabel(this.status()));
  protected readonly tone = computed(() => {
    switch (this.status()) {
      case 'SUBMITTED':
      case 'PARTIALLY_RECEIVED':
      case 'AWAITING':
        return 'waiting';
      case 'ACTIVE':
      case 'APPROVED':
      case 'ACCEPTED':
      case 'RECEIVED':
        return 'good';
      case 'ORDERED':
      case 'ISSUED':
        return 'moving';
      case 'REJECTED':
      case 'CANCELLED':
      case 'DELAYED':
        return 'stopped';
      default:
        return 'quiet';
    }
  });
}
