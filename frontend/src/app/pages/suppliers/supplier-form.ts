import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { applyServerErrors, errorMessage } from '../../core/api-error';
import { notBlank, readyToSubmit } from '../../core/form-utils';
import { SupplierRequest, SupplierStatus } from '../../core/models';
import { SupplierService } from '../../core/supplier.service';
import { FieldError } from '../../shared/field-error';
import { InvalidField } from '../../shared/invalid-field';
import { PageState } from '../../shared/page-state';
import { ToastService } from '../../shared/toast';

@Component({
  selector: 'app-supplier-form',
  imports: [ReactiveFormsModule, RouterLink, FieldError, InvalidField, PageState],
  templateUrl: './supplier-form.html',
})
export class SupplierForm implements OnInit {
  /** Route parameter. Present when editing, absent when adding. */
  readonly id = input<string>();

  private readonly service = inject(SupplierService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);
  private readonly builder = inject(FormBuilder).nonNullable;

  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal<string | null>(null);

  protected readonly form = this.builder.group({
    supplierCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]{3,20}$/)]],
    companyName: ['', [Validators.required, notBlank, Validators.maxLength(120)]],
    contactPerson: ['', [Validators.required, notBlank, Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9][0-9 -]{6,18}$/)]],
    address: ['', Validators.maxLength(255)],
    city: ['', [Validators.required, notBlank, Validators.maxLength(60)]],
    status: ['ACTIVE' as SupplierStatus, Validators.required],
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
      next: (supplier) => {
        this.form.patchValue({ ...supplier, address: supplier.address ?? '' });
        this.loading.set(false);
      },
      error: (error: unknown) => this.loadError.set(errorMessage(error)),
    });
  }

  protected save(): void {
    if (!readyToSubmit(this.form) || this.saving()) {
      return;
    }
    const body: SupplierRequest = this.form.getRawValue();
    const id = this.id();
    this.saving.set(true);
    this.saveError.set(null);
    (id ? this.service.update(Number(id), body) : this.service.create(body)).subscribe({
      next: (saved) => {
        this.toasts.success(`${saved.companyName} saved`);
        this.router.navigate(['/suppliers', saved.supplierId]);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveError.set(errorMessage(error));
        applyServerErrors(this.form, error);
      },
    });
  }
}
