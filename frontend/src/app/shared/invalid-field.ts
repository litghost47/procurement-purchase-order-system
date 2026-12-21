import { Directive, inject } from '@angular/core';
import { NgControl } from '@angular/forms';
import { fieldMessage } from './field-error';

/** Marks an invalid input for styling and screen readers, and links it to its error message. */
@Directive({
  selector: '[formControlName].form-control, [formControlName].form-select',
  host: {
    '[class.is-invalid]': 'invalid',
    '[attr.aria-invalid]': 'invalid ? "true" : null',
    '[attr.aria-describedby]': 'invalid ? control.name + "-error" : null',
  },
})
export class InvalidField {
  protected readonly control = inject(NgControl);

  protected get invalid(): boolean {
    return !!this.control.control && fieldMessage(this.control.control, String(this.control.name), 'x') !== null;
  }
}
