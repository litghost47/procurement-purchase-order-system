import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { applyServerErrors, errorMessage } from '../../core/api-error';
import { dateOrder, isoDate, moneyFormat, readyToSubmit, wholeNumber } from '../../core/form-utils';
import { QuotationRequest, Requisition, Supplier } from '../../core/models';
import { QuotationService } from '../../core/quotation.service';
import { RequisitionService } from '../../core/requisition.service';
import { SupplierService } from '../../core/supplier.service';
import { FieldError } from '../../shared/field-error';
import { InvalidField } from '../../shared/invalid-field';
import { PageState } from '../../shared/page-state';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-quotation-form',
  imports: [ReactiveFormsModule, RouterLink, FieldError, InvalidField, PageState],
  templateUrl: './quotation-form.html',
})
export class QuotationForm implements OnInit {
  readonly id = input<string>();
  /** Query parameter used when the form is opened from a requisition. */
  readonly requisitionId = input<string>();

  private readonly service = inject(QuotationService);
  private readonly supplierService = inject(SupplierService);
  private readonly requisitionService = inject(RequisitionService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly builder = inject(FormBuilder).nonNullable;

  protected readonly suppliers = signal<Supplier[]>([]);
  protected readonly requisitions = signal<Requisition[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly form = this.builder.group(
    {
      quotationNumber: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9/-]{3,30}$/)]],
      requisitionId: [null as number | null, Validators.required],
      supplierId: [null as number | null, Validators.required],
      quotationDate: [isoDate(), Validators.required],
      validityDate: [isoDate(30), Validators.required],
      quotedAmount: [
        null as number | null,
        [Validators.required, Validators.min(0.01), Validators.max(999999999999), moneyFormat],
      ],
      deliveryDays: [
        null as number | null,
        [Validators.required, Validators.min(0), Validators.max(365), wholeNumber],
      ],
    },
    { validators: dateOrder('quotationDate', 'validityDate', 'Validity date cannot be before the quotation date') },
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = this.id();
    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({
      suppliers: this.supplierService.list({ status: 'ACTIVE' }),
      requisitions: this.requisitionService.list({ status: 'APPROVED' }),
      quotation: id ? this.service.get(Number(id)) : of(null),
    }).subscribe({
      next: ({ suppliers, requisitions, quotation }) => {
        this.suppliers.set(suppliers);
        this.requisitions.set(requisitions);
        if (quotation) {
          this.form.patchValue(quotation);
        } else if (requisitions.some((r) => r.requisitionId === Number(this.requisitionId()))) {
          this.form.controls.requisitionId.setValue(Number(this.requisitionId()));
        }
        this.loading.set(false);
      },
      error: (error: unknown) => this.loadError.set(errorMessage(error)),
    });
  }

  protected get selected(): Requisition | undefined {
    return this.requisitions().find((r) => r.requisitionId === this.form.controls.requisitionId.value);
  }

  protected save(): void {
    if (!readyToSubmit(this.form) || this.saving()) {
      return;
    }
    const body: QuotationRequest = this.form.getRawValue();
    const id = this.id();
    this.saving.set(true);
    this.saveError.set(null);
    (id ? this.service.update(Number(id), body) : this.service.create(body)).subscribe({
      next: (saved) => {
        this.toasts.success(`Quotation ${saved.quotationNumber} saved`);
        this.router.navigate(['/quotations', saved.quotationId]);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveError.set(errorMessage(error));
        applyServerErrors(this.form, error);
      },
    });
  }
}
