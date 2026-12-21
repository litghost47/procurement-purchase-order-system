import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/** Shows the first validation message of a form control, from the browser or from the API. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (message(); as text) {
      <div class="field-error" [id]="name() + '-error'">{{ text }}</div>
    }
  `,
})
export class FieldError {
  readonly control = input.required<AbstractControl>();
  readonly name = input.required<string>();
  /** Message for a pattern mismatch, because only the form knows the expected format. */
  readonly patternMessage = input('The format is not valid');

  protected message(): string | null {
    return fieldMessage(this.control(), this.name(), this.patternMessage());
  }
}

export function fieldMessage(control: AbstractControl, name: string, patternMessage: string): string | null {
  if (!control.touched) {
    return null;
  }
  const errors = control.errors ?? {};
  if (errors['server']) return errors['server'] as string;
  if (errors['required']) return 'This field is required';
  if (errors['email']) return 'Enter a valid email address';
  if (errors['maxlength']) return `Use at most ${errors['maxlength'].requiredLength} characters`;
  if (errors['min']) {
    return errors['min'].min === 0.01 ? 'Enter an amount greater than zero' : `Enter ${errors['min'].min} or more`;
  }
  if (errors['max']) return `Enter ${errors['max'].max} or less`;
  if (errors['money']) return 'Use at most two decimal places';
  if (errors['whole']) return 'Enter a whole number';
  if (errors['pattern']) return patternMessage;
  const dates = control.parent?.errors?.['dateOrder'] as { field: string; message: string } | undefined;
  return dates?.field === name ? dates.message : null;
}
