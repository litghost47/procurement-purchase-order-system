import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../../core/api-error';
import { PurchaseOrder, Quotation, Requisition, RequisitionStatus } from '../../core/models';
import { PurchaseOrderService } from '../../core/purchase-order.service';
import { QuotationService } from '../../core/quotation.service';
import { RequisitionService } from '../../core/requisition.service';
import { StatusAction, quotationStatus, statusLabel } from '../../core/status-labels';
import { ConfirmService } from '../../shared/confirm-dialog';
import { PageState } from '../../shared/page-state';
import { StatusBadge } from '../../shared/status-badge';
import { ToastService } from '../../shared/toast';

const ACTIONS: StatusAction<RequisitionStatus>[] = [
  { status: 'SUBMITTED', label: 'Submit for approval' },
  { status: 'APPROVED', label: 'Approve' },
  { status: 'DRAFT', label: 'Return to draft' },
  { status: 'REJECTED', label: 'Reject', danger: true },
  {
    status: 'CLOSED',
    label: 'Close requisition',
    confirm: 'A closed requisition cannot be reopened, and no more orders can be raised from it.',
  },
];

@Component({
  selector: 'app-requisition-detail',
  imports: [CurrencyPipe, DatePipe, RouterLink, PageState, StatusBadge],
  templateUrl: './requisition-detail.html',
})
export class RequisitionDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly service = inject(RequisitionService);
  private readonly quotationService = inject(QuotationService);
  private readonly orderService = inject(PurchaseOrderService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly requisition = signal<Requisition | null>(null);
  protected readonly quotations = signal<Quotation[]>([]);
  protected readonly orders = signal<PurchaseOrder[]>([]);
  protected readonly error = signal<string | null>(null);
  protected readonly quotationStatus = quotationStatus;

  protected readonly actions = computed(() =>
    ACTIONS.filter((action) => this.requisition()?.nextStatuses.includes(action.status)),
  );
  protected readonly remaining = computed(() => {
    const ordered = this.orders()
      .filter((order) => order.status !== 'CANCELLED')
      .reduce((sum, order) => sum + order.quantity, 0);
    return (this.requisition()?.quantity ?? 0) - ordered;
  });
  protected readonly canOrder = computed(
    () => ['APPROVED', 'ORDERED'].includes(this.requisition()?.status ?? '') && this.remaining() > 0,
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = Number(this.id());
    this.error.set(null);
    forkJoin({
      requisition: this.service.get(id),
      quotations: this.quotationService.list({ requisitionId: id }),
      orders: this.orderService.list({ requisitionId: id }),
    }).subscribe({
      next: (result) => {
        this.quotations.set(result.quotations);
        this.orders.set(result.orders);
        this.requisition.set(result.requisition);
      },
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }

  protected async run(action: StatusAction<RequisitionStatus>, requisition: Requisition): Promise<void> {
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
    this.service.changeStatus(requisition.requisitionId, action.status).subscribe({
      next: (saved) => {
        this.requisition.set(saved);
        this.toasts.success(`${saved.requestNumber}: ${statusLabel(saved.status)}`);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }

  protected async remove(requisition: Requisition): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Delete ${requisition.requestNumber}?`,
      message: 'This permanently removes the draft requisition.',
      action: 'Delete requisition',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.service.delete(requisition.requisitionId).subscribe({
      next: () => {
        this.toasts.success(`${requisition.requestNumber} deleted`);
        this.router.navigate(['/requisitions']);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }
}
