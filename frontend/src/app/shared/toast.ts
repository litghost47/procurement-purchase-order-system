import { Component, Injectable, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly current = signal<{ text: string; error: boolean } | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  success(text: string): void {
    this.show(text, false, 5000);
  }

  /** Errors stay longer because they explain what to do next. */
  error(text: string): void {
    this.show(text, true, 12000);
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.current.set(null);
  }

  private show(text: string, error: boolean, duration: number): void {
    clearTimeout(this.timer);
    this.current.set({ text, error });
    this.timer = setTimeout(() => this.current.set(null), duration);
  }
}

@Component({
  selector: 'app-toast',
  template: `
    <div class="toast-area" aria-live="polite">
      @if (toasts.current(); as toast) {
        <div class="toast-note" [class.toast-error]="toast.error">
          <span>{{ toast.text }}</span>
          <button type="button" class="btn-close btn-close-white" aria-label="Dismiss" (click)="toasts.dismiss()"></button>
        </div>
      }
    </div>
  `,
})
export class Toast {
  protected readonly toasts = inject(ToastService);
}
