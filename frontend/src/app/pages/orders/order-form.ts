import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { applyServerErrors, errorMessage } from '../../core/api-error';
import { dateOrder, isoDate, moneyFormat, readyToSubmit, wholeNumber } from '../../core/form-utils';
import { PurchaseOrder, PurchaseOrderRequest, Quotation, Requisition, Supplier } from '../../core/models';
import { PurchaseOrderService } from '../../core/purchase-order.service';
import { QuotationService } from '../../core/quotation.service';
import { RequisitionService } from '../../core/requisition.service';
import { SupplierService } from '../../core/supplier.service';
import { FieldError } from '../../shared/field-error';
import { InvalidField } from '../../shared/invalid-field';
import { PageState } from '../../shared/page-state';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-order-form',
  imports: [ReactiveFormsModule, RouterLink, FieldError, InvalidField, PageState],
  templateUrl: './order-form.html',
})
export class OrderForm implements OnInit {
  readonly id = input<string>();
  /** Query parameter used when the form is opened from a requisition or quotation. */
  readonly requisitionId = input<string>();

  private readonly service = inject(PurchaseOrderService);
  private readonly supplierService = inject(SupplierService);
  private readonly requisitionService = inject(RequisitionService);
  private readonly quotationService = inject(QuotationService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly builder = inject(FormBuilder).nonNullable;

  private readonly orders = signal<PurchaseOrder[]>([]);
  private readonly acceptedQuotations = signal<Quotation[]>([]);
  private readonly chosenRequisitionId = signal<number | null>(null);

  protected readonly order = signal<PurchaseOrder | null>(null);
  protected readonly suppliers = signal<Supplier[]>([]);
  protected readonly requisitions = signal<Requisition[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly requisition = computed(
    () => this.requisitions().find((r) => r.requisitionId === this.chosenRequisitionId()) ?? null,
  );
  protected readonly quotations = computed(() =>
    this.acceptedQuotations().filter((q) => q.requisitionId === this.chosenRequisitionId()),
  );
  protected readonly remaining = computed(() => this.unitsLeft(this.requisition()));
  /** After an order is issued only its delivery date can change. */
  protected readonly dateOnly = computed(() => {
    const order = this.order();
    return order !== null && order.status !== 'DRAFT';
  });

  protected readonly form = this.builder.group(
    {
      requisitionId: [null as number | null, Validators.required],
      quotationId: [null as number | null],
      supplierId: [null as number | null, Validators.required],
      orderDate: [isoDate(), Validators.required],
      expectedDeliveryDate: [isoDate(14), Validators.required],
      quantity: [null as number | null, [Validators.required, Validators.min(1), wholeNumber]],
      totalAmount: [
        null as number | null,
        [Validators.required, Validators.min(0.01), Validators.max(999999999999), moneyFormat],
      ],
    },
    {
      validators: dateOrder(
        'orderDate',
        'expectedDeliveryDate',
        'Expected delivery date cannot be before the order date',
      ),
    },
  );

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = this.id();
    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({
      suppliers: this.supplierService.list(),
      requisitions: this.requisitionService.list(),
      quotations: this.quotationService.list({ status: 'ACCEPTED' }),
      orders: this.service.list(),
      order: id ? this.service.get(Number(id)) : of(null),
    }).subscribe({
      next: ({ suppliers, requisitions, quotations, orders, order }) => {
        this.orders.set(orders);
        this.acceptedQuotations.set(quotations);
        this.order.set(order);
        this.suppliers.set(suppliers.filter((s) => s.status === 'ACTIVE' || s.supplierId === order?.supplierId));
        this.requisitions.set(
          requisitions.filter(
            (r) =>
              r.requisitionId === order?.requisitionId ||
              (['APPROVED', 'ORDERED'].includes(r.status) && this.unitsLeft(r) > 0),
          ),
        );
        if (order) {
          this.fillFrom(order);
        } else {
          this.startFrom(Number(this.requisitionId()));
        }
        this.loading.set(false);
      },
      error: (error: unknown) => this.loadError.set(errorMessage(error)),
    });
  }

  /** Fills the form from the chosen requisition and its accepted quotation, if there is one. */
  protected onRequisitionChange(): void {
    this.chosenRequisitionId.set(this.form.controls.requisitionId.value);
    this.form.controls.quotationId.setValue(this.quotations()[0]?.quotationId ?? null);
    this.form.controls.quantity.setValue(this.requisition() ? this.remaining() : null);
    this.onQuotationChange();
  }

  /** The supplier comes from the quotation, so it is locked while one is chosen. */
  protected onQuotationChange(): void {
    const quotation = this.chosenQuotation();
    const supplier = this.form.controls.supplierId;
    if (quotation) {
      supplier.setValue(quotation.supplierId);
      supplier.disable();
      const orderDate = this.form.controls.orderDate.value || isoDate();
      this.form.controls.expectedDeliveryDate.setValue(isoDate(quotation.deliveryDays, orderDate));
    } else {
      supplier.enable();
    }
    this.suggestTotal();
  }

  /** Works out the total for part of the quoted or estimated quantity. */
  protected suggestTotal(): void {
    const requisition = this.requisition();
    const quantity = this.form.controls.quantity.value;
    if (!requisition || !quantity) {
      return;
    }
    const quotation = this.chosenQuotation();
    const unitPrice = quotation ? quotation.quotedAmount / requisition.quantity : requisition.estimatedPrice;
    this.form.controls.totalAmount.setValue(Math.round(unitPrice * quantity * 100) / 100);
  }

  protected save(): void {
    if (!readyToSubmit(this.form) || this.saving()) {
      return;
    }
    const body: PurchaseOrderRequest = this.form.getRawValue();
    const id = this.id();
    this.saving.set(true);
    this.saveError.set(null);
    (id ? this.service.update(Number(id), body) : this.service.create(body)).subscribe({
      next: (saved) => {
        this.toasts.success(`${saved.poNumber} saved`);
        this.router.navigate(['/purchase-orders', saved.purchaseOrderId]);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveError.set(errorMessage(error));
        applyServerErrors(this.form, error);
      },
    });
  }

  private startFrom(requisitionId: number): void {
    if (this.requisitions().some((r) => r.requisitionId === requisitionId)) {
      this.form.controls.requisitionId.setValue(requisitionId);
      this.onRequisitionChange();
    }
  }

  private fillFrom(order: PurchaseOrder): void {
    this.chosenRequisitionId.set(order.requisitionId);
    this.form.patchValue(order);
    if (this.dateOnly()) {
      this.form.disable();
      this.form.controls.expectedDeliveryDate.enable();
    } else {
      this.form.controls.requisitionId.disable();
      if (order.quotationId) {
        this.form.controls.supplierId.disable();
      }
    }
  }

  private chosenQuotation(): Quotation | undefined {
    return this.quotations().find((q) => q.quotationId === this.form.controls.quotationId.value);
  }

  private unitsLeft(requisition: Requisition | null): number {
    if (!requisition) {
      return 0;
    }
    const ordered = this.orders()
      .filter((o) => o.requisitionId === requisition.requisitionId && o.status !== 'CANCELLED')
      .filter((o) => o.purchaseOrderId !== this.order()?.purchaseOrderId)
      .reduce((sum, o) => sum + o.quantity, 0);
    return requisition.quantity - ordered;
  }
}
