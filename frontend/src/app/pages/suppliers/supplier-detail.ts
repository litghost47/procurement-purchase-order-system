import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api-error';
import { Supplier } from '../../core/models';
import { SupplierService } from '../../core/supplier.service';
import { ConfirmService } from '../../shared/confirm-dialog';
import { PageState } from '../../shared/page-state';
import { StatusBadge } from '../../shared/status-badge';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-supplier-detail',
  imports: [RouterLink, PageState, StatusBadge],
  templateUrl: './supplier-detail.html',
})
export class SupplierDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly service = inject(SupplierService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly supplier = signal<Supplier | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.service.get(Number(this.id())).subscribe({
      next: (supplier) => this.supplier.set(supplier),
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }

  protected toggleStatus(supplier: Supplier): void {
    const { supplierId, ...request } = supplier;
    const status = supplier.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.service.update(supplierId, { ...request, status }).subscribe({
      next: (saved) => {
        this.supplier.set(saved);
        this.toasts.success(`${saved.companyName} is now ${status === 'ACTIVE' ? 'active' : 'inactive'}`);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }

  protected async remove(supplier: Supplier): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Delete ${supplier.companyName}?`,
      message: 'This permanently removes the supplier. Suppliers used by quotations or orders are kept.',
      action: 'Delete supplier',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.service.delete(supplier.supplierId).subscribe({
      next: () => {
        this.toasts.success(`${supplier.companyName} deleted`);
        this.router.navigate(['/suppliers']);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }
}
