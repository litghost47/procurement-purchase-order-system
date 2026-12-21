import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api-error';
import { Product } from '../../core/models';
import { ProductService } from '../../core/product.service';
import { ConfirmService } from '../../shared/confirm-dialog';
import { PageState } from '../../shared/page-state';
import { StatusBadge } from '../../shared/status-badge';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink, PageState, StatusBadge],
  templateUrl: './product-detail.html',
})
export class ProductDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly service = inject(ProductService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly product = signal<Product | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.error.set(null);
    this.service.get(Number(this.id())).subscribe({
      next: (product) => this.product.set(product),
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }

  protected toggleActive(product: Product): void {
    const { productId, ...request } = product;
    this.service.update(productId, { ...request, active: !product.active }).subscribe({
      next: (saved) => {
        this.product.set(saved);
        this.toasts.success(`${saved.productName} is now ${saved.active ? 'active' : 'inactive'}`);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }

  protected async remove(product: Product): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Delete ${product.productName}?`,
      message: 'This permanently removes the product. Products used by requisitions are kept.',
      action: 'Delete product',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.service.delete(product.productId).subscribe({
      next: () => {
        this.toasts.success(`${product.productName} deleted`);
        this.router.navigate(['/products']);
      },
      error: (error: unknown) => this.toasts.error(errorMessage(error)),
    });
  }
}
