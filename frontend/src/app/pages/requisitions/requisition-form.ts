import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { applyServerErrors, errorMessage } from '../../core/api-error';
import { dateOrder, isoDate, moneyFormat, notBlank, readyToSubmit, wholeNumber } from '../../core/form-utils';
import { Product, RequisitionRequest } from '../../core/models';
import { ProductService } from '../../core/product.service';
import { RequisitionService } from '../../core/requisition.service';
import { FieldError } from '../../shared/field-error';
import { InvalidField } from '../../shared/invalid-field';
import { PageState } from '../../shared/page-state';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-requisition-form',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink, FieldError, InvalidField, PageState],
  templateUrl: './requisition-form.html',
})
export class RequisitionForm implements OnInit {
  readonly id = input<string>();

  private readonly service = inject(RequisitionService);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly builder = inject(FormBuilder).nonNullable;

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly form = this.builder.group(
    {
      requestDate: [isoDate(), Validators.required],
      department: ['', [Validators.required, notBlank, Validators.maxLength(60)]],
      requestedBy: ['', [Validators.required, notBlank, Validators.maxLength(80)]],
      requiredDate: [isoDate(14), Validators.required],
      productId: [null as number | null, Validators.required],
      quantity: [
        null as number | null,
        [Validators.required, Validators.min(1), Validators.max(1000000), wholeNumber],
      ],
      estimatedPrice: [
        null as number | null,
        [Validators.required, Validators.min(0.01), Validators.max(9999999999), moneyFormat],
      ],
      remarks: ['', Validators.maxLength(500)],
    },
    { validators: dateOrder('requestDate', 'requiredDate', 'Required date cannot be before the request date') },
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = this.id();
    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({
      products: this.productService.list({ active: true }),
      requisition: id ? this.service.get(Number(id)) : of(null),
    }).subscribe({
      next: ({ products, requisition }) => {
        this.products.set(products);
        if (requisition) {
          this.form.patchValue({ ...requisition, remarks: requisition.remarks ?? '' });
        }
        this.loading.set(false);
      },
      error: (error: unknown) => this.loadError.set(errorMessage(error)),
    });
  }

  /** Suggests the standard price of the chosen product as the estimate. */
  protected useStandardPrice(): void {
    const product = this.products().find((p) => p.productId === this.form.controls.productId.value);
    if (product) {
      this.form.controls.estimatedPrice.setValue(product.standardPrice);
    }
  }

  protected get total(): number {
    const { quantity, estimatedPrice } = this.form.getRawValue();
    return (quantity ?? 0) * (estimatedPrice ?? 0);
  }

  protected save(): void {
    if (!readyToSubmit(this.form) || this.saving()) {
      return;
    }
    const body: RequisitionRequest = this.form.getRawValue();
    const id = this.id();
    this.saving.set(true);
    this.saveError.set(null);
    (id ? this.service.update(Number(id), body) : this.service.create(body)).subscribe({
      next: (saved) => {
        this.toasts.success(`${saved.requestNumber} saved as a draft`);
        this.router.navigate(['/requisitions', saved.requisitionId]);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveError.set(errorMessage(error));
        applyServerErrors(this.form, error);
      },
    });
  }
}
