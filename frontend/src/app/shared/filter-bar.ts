import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

export interface Option {
  value: string;
  label: string;
}

@Component({
  selector: 'app-filter-bar',
  imports: [ReactiveFormsModule],
  template: `
    <form class="filters" role="search" [formGroup]="form()" (submit)="$event.preventDefault()">
      <div class="filter-search">
        <label for="search" class="form-label">Search</label>
        <input id="search" type="search" class="form-control" formControlName="search" [placeholder]="placeholder()" />
      </div>
      <div>
        <label for="status" class="form-label">Status</label>
        <select id="status" class="form-select" formControlName="status">
          <option value="">All</option>
          @for (option of options(); track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </select>
      </div>
    </form>
  `,
})
export class FilterBar {
  readonly form = input.required<FormGroup>();
  readonly options = input.required<Option[]>();
  readonly placeholder = input('');
}
