import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from './shared/confirm-dialog';
import { NavBar } from './shared/nav-bar';
import { Toast } from './shared/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavBar, ConfirmDialog, Toast],
  template: `
    <app-nav-bar />
    <main id="main" class="container-xl" tabindex="-1">
      <router-outlet />
    </main>
    <app-confirm-dialog />
    <app-toast />
  `,
})
export class App {}
