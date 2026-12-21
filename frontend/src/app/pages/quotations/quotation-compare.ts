import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../../core/api-error';
import { Quotation, Requisition } from '../../core/models';
import { QuotationService } from '../../core/quotation.service';
import { RequisitionService } from '../../core/requisition.service';
import { quotationStatus } from '../../core/status-labels';
import { ConfirmService } from '../../shared/confirm-dialog';
import { PageState } from '../../shared/page-state';
import { StatusBadge } from '../../shared/status-badge';
import { ToastService } from '../../shared/toast';

/** Side-by-side view of all quotations received for one requisition. */
@Component({
  selector: 'app-quotation-compare',
  imports: [CurrencyPipe, DatePipe, RouterLink, PageState, StatusBadge],
  templateUrl: './quotation-compare.html',
})
export class QuotationCompare implements OnInit {
  /** Query parameter: the requisition to open with. */
  readonly requisitionId = input<string>();

  private readonly service = inject(QuotationService);
  private readonly requisitionService = inject(RequisitionService);
  private readonly toasts = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly all = signal<Quotation[]>([]);
  protected readonly requisitions = signal<Requisition[]>([]);
  protected readonly selectedId = signal<number | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly quotationStatus = quotationStatus;

  protected readonly requisition = computed(
    () => this.requisitions().find((r) => r.requisitionId === this.selectedId()) ?? null,
  );
  protected readonly quotes = computed(() =>
    this.all()
      .filter((q) => q.requisitionId === this.selectedId())
      .sort((a, b) => a.quotedAmount - b.quotedAmount),
  );
  protected readonly lowest = computed(() => Math.min(...this.quotes().map((q) => q.quotedAmount)));
  protected readonly fastest = computed(() => Math.min(...this.quotes().map((q) => q.deliveryDays)));

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({ quotations: this.service.list(), requisitions: this.requisitionService.list() }).subscribe({
      next: ({ quotations, requisitions }) => {
        const quoted = requisitions.filter((r) => quotations.some((q) => q.requisitionId === r.requisitionId));
        this.all.set(quotations);
        this.requisitions.set(quoted);
        if (this.selectedId() === null) {
          const asked = quoted.find((r) => r.requisitionId === Number(this.requisitionId()));
          const waiting = quoted.find((r) => r.status === 'APPROVED');
          this.selectedId.set((asked ?? waiting ?? quoted[0])?.requisitionId ?? null);
        }
        this.loading.set(false);
      },
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }

  protected select(event: Event): void {
    this.selectedId.set(Number((event.target as HTMLSelectElement).value));
  }

  protected async accept(quotation: Quotation): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Accept ${quotation.supplierName}?`,
      message: `Other quotations awaiting review for ${quotation.requestNumber} will be rejected. This cannot be undone.`,
      action: 'Accept quotation',
    });
    if (!confirmed) {
      return;
    }
    this.service.changeStatus(quotation.quotationId, 'ACCEPTED').subscribe({
      next: () => {
        this.toasts.success(`Quotation ${quotation.quotationNumber} accepted`);
        this.load();
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }
}
