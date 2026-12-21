import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api-error';
import { PurchaseOrder, PurchaseOrderStatus } from '../../core/models';
import { PurchaseOrderService } from '../../core/purchase-order.service';
import { StatusAction, statusLabel } from '../../core/status-labels';
import { ConfirmService } from '../../shared/confirm-dialog';
import { PageState } from '../../shared/page-state';
import { StatusBadge } from '../../shared/status-badge';
import { ToastService } from '../../shared/toast';

const ACTIONS: StatusAction<PurchaseOrderStatus>[] = [
  {
    status: 'ISSUED',
    label: 'Issue to supplier',
    confirm: 'After issue, only the expected delivery date can be edited.',
  },
  {
    status: 'RECEIVED',
    label: 'Mark received',
    confirm: 'This records the full quantity as delivered and completes the order.',
  },
  { status: 'PARTIALLY_RECEIVED', label: 'Mark partly received' },
  {
    status: 'CANCELLED',
    label: 'Cancel order',
    confirm: 'A cancelled order cannot be reopened. Its units become available to order again.',
    danger: true,
  },
];

@Component({
  selector: 'app-order-detail',
  imports: [CurrencyPipe, DatePipe, RouterLink, PageState, StatusBadge],
  templateUrl: './order-detail.html',
})
export class OrderDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly service = inject(PurchaseOrderService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly order = signal<PurchaseOrder | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly actions = computed(() =>
    ACTIONS.filter((action) => this.order()?.nextStatuses.includes(action.status)),
  );
  protected readonly editable = computed(() =>
    ['DRAFT', 'ISSUED', 'PARTIALLY_RECEIVED'].includes(this.order()?.status ?? ''),
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.service.get(Number(this.id())).subscribe({
      next: (order) => this.order.set(order),
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }

  protected async run(action: StatusAction<PurchaseOrderStatus>, order: PurchaseOrder): Promise<void> {
    if (action.confirm) {
      const confirmed = await this.confirm.ask({
        title: `${action.label}?`,
        message: action.confirm,
        action: action.label,
        danger: action.danger,
      });
      if (!confirmed) {
        return;
      }
    }
    this.service.changeStatus(order.purchaseOrderId, action.status).subscribe({
      next: (saved) => {
        this.order.set(saved);
        this.toasts.success(`${saved.poNumber}: ${statusLabel(saved.status)}`);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }

  protected async remove(order: PurchaseOrder): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Delete ${order.poNumber}?`,
      message: 'This permanently removes the draft order.',
      action: 'Delete order',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.service.delete(order.purchaseOrderId).subscribe({
      next: () => {
        this.toasts.success(`${order.poNumber} deleted`);
        this.router.navigate(['/purchase-orders']);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }
}
