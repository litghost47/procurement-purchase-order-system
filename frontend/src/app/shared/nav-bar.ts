import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#main" (click)="skip($event)">Skip to content</a>
    <header class="topbar">
      <div class="container-xl topbar-inner">
        <a routerLink="/dashboard" class="brand">Procurement desk</a>
        <button type="button" class="menu-button" aria-controls="site-nav" [attr.aria-expanded]="open()"
                (click)="open.set(!open())">Menu</button>
        <nav id="site-nav" aria-label="Main" [class.open]="open()">
          @for (item of items; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active" ariaCurrentWhenActive="page"
               (click)="open.set(false)">{{ item.label }}</a>
          }
        </nav>
      </div>
    </header>
  `,
})
export class NavBar {
  protected readonly open = signal(false);
  protected readonly items = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/requisitions', label: 'Requisitions' },
    { path: '/quotations', label: 'Quotations' },
    { path: '/purchase-orders', label: 'Purchase orders' },
    { path: '/suppliers', label: 'Suppliers' },
    { path: '/products', label: 'Products' },
  ];

  protected skip(event: Event): void {
    event.preventDefault();
    document.getElementById('main')?.focus();
  }
}
