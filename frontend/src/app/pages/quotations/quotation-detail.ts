import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api-error';
import { Quotation, QuotationStatus } from '../../core/models';
import { QuotationService } from '../../core/quotation.service';
import { quotationStatus } from '../../core/status-labels';
import { ConfirmService } from '../../shared/confirm-dialog';
import { PageState } from '../../shared/page-state';
import { StatusBadge } from '../../shared/status-badge';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-quotation-detail',
  imports: [CurrencyPipe, DatePipe, RouterLink, PageState, StatusBadge],
  templateUrl: './quotation-detail.html',
})
export class QuotationDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly service = inject(QuotationService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly quotation = signal<Quotation | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly quotationStatus = quotationStatus;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.service.get(Number(this.id())).subscribe({
      next: (quotation) => this.quotation.set(quotation),
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }

  protected async decide(quotation: Quotation, status: QuotationStatus): Promise<void> {
    const accept = status === 'ACCEPTED';
    const confirmed = await this.confirm.ask({
      title: `${accept ? 'Accept' : 'Reject'} quotation ${quotation.quotationNumber}?`,
      message: accept
        ? `Other quotations awaiting review for ${quotation.requestNumber} will be rejected. This cannot be undone.`
        : 'A rejected quotation cannot be reopened.',
      action: accept ? 'Accept quotation' : 'Reject quotation',
      danger: !accept,
    });
    if (!confirmed) {
      return;
    }
    this.service.changeStatus(quotation.quotationId, status).subscribe({
      next: (saved) => {
        this.quotation.set(saved);
        this.toasts.success(`Quotation ${saved.quotationNumber} ${accept ? 'accepted' : 'rejected'}`);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }

  protected async remove(quotation: Quotation): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Delete quotation ${quotation.quotationNumber}?`,
      message: 'This permanently removes the quotation.',
      action: 'Delete quotation',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.service.delete(quotation.quotationId).subscribe({
      next: () => {
        this.toasts.success(`Quotation ${quotation.quotationNumber} deleted`);
        this.router.navigate(['/quotations']);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }
}
