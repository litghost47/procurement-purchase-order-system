import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { applyServerErrors, errorMessage } from '../../core/api-error';
import { moneyFormat, notBlank, readyToSubmit } from '../../core/form-utils';
import { ProductRequest } from '../../core/models';
import { ProductService } from '../../core/product.service';
import { FieldError } from '../../shared/field-error';
import { InvalidField } from '../../shared/invalid-field';
import { PageState } from '../../shared/page-state';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink, FieldError, InvalidField, PageState],
  templateUrl: './product-form.html',
})
export class ProductForm implements OnInit {
  readonly id = input<string>();

  private readonly service = inject(ProductService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly builder = inject(FormBuilder).nonNullable;

  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly form = this.builder.group({
    sku: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]{3,30}$/)]],
    productName: ['', [Validators.required, notBlank, Validators.maxLength(120)]],
    description: ['', Validators.maxLength(500)],
    unit: ['Each', [Validators.required, notBlank, Validators.maxLength(20)]],
    standardPrice: [
      null as number | null,
      [Validators.required, Validators.min(0.01), Validators.max(9999999999), moneyFormat],
    ],
    active: [true],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = this.id();
    if (!id) {
      return;
    }
    this.loading.set(true);
    this.loadError.set(null);
    this.service.get(Number(id)).subscribe({
      next: (product) => {
        this.form.patchValue({ ...product, description: product.description ?? '' });
        this.loading.set(false);
      },
      error: (error: unknown) => this.loadError.set(errorMessage(error)),
    });
  }

  protected save(): void {
    if (!readyToSubmit(this.form) || this.saving()) {
      return;
    }
    const body: ProductRequest = this.form.getRawValue();
    const id = this.id();
    this.saving.set(true);
    this.saveError.set(null);
    (id ? this.service.update(Number(id), body) : this.service.create(body)).subscribe({
      next: (saved) => {
        this.toasts.success(`${saved.productName} saved`);
        this.router.navigate(['/products', saved.productId]);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveError.set(errorMessage(error));
        applyServerErrors(this.form, error);
      },
    });
  }
}
