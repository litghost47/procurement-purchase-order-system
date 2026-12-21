import { Component, ElementRef, Injectable, effect, inject, signal, viewChild } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  action: string;
  danger?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly options = signal<ConfirmOptions | null>(null);
  private resolve?: (confirmed: boolean) => void;

  /** Opens the dialog and resolves to true when the user confirms. */
  ask(options: ConfirmOptions): Promise<boolean> {
    this.options.set(options);
    return new Promise((resolve) => (this.resolve = resolve));
  }

  answer(confirmed: boolean): void {
    this.options.set(null);
    this.resolve?.(confirmed);
    this.resolve = undefined;
  }
}

/** One dialog placed in the app shell and reused by every page. */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog #dialog class="confirm" aria-labelledby="confirm-title" (cancel)="confirm.answer(false)">
      @if (confirm.options(); as options) {
        <h2 id="confirm-title">{{ options.title }}</h2>
        <p>{{ options.message }}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-outline-secondary" (click)="confirm.answer(false)">Go back</button>
          <button type="button" class="btn" [class.btn-danger]="options.danger" [class.btn-primary]="!options.danger"
                  (click)="confirm.answer(true)">{{ options.action }}</button>
        </div>
      }
    </dialog>
  `,
})
export class ConfirmDialog {
  protected readonly confirm = inject(ConfirmService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.confirm.options()) {
        element.showModal();
      } else if (element.open) {
        element.close();
      }
    });
  }
}
