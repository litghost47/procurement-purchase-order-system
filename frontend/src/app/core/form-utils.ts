import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Local date as yyyy-MM-dd, the format used by date inputs and the API. */
export function isoDate(addDays = 0, from?: string): string {
  const date = from ? new Date(`${from}T00:00:00`) : new Date();
  date.setDate(date.getDate() + addDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Rejects text made only of spaces, which the API also rejects. */
export const notBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim() === '' ? { required: true } : null;

/** Allows at most two decimal places. */
export const moneyFormat: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.value === null || /^-?\d+(\.\d{1,2})?$/.test(String(control.value)) ? null : { money: true };

export const wholeNumber: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.value === null || Number.isInteger(Number(control.value)) ? null : { whole: true };

/** Group validator: the end date cannot be before the start date. */
export function dateOrder(start: string, end: string, message: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const from = group.get(start)?.value as string;
    const to = group.get(end)?.value as string;
    return from && to && to < from ? { dateOrder: { field: end, message } } : null;
  };
}

/** Returns true when the form can be sent; otherwise shows the errors and focuses the first one. */
export function readyToSubmit(form: FormGroup): boolean {
  form.markAllAsTouched();
  if (form.valid) {
    return true;
  }
  setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  return false;
}
