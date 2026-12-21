import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1>Page not found</h1>
    <p>No page exists at this address. <a routerLink="/dashboard">Go to the dashboard</a></p>
  `,
})
export class NotFound {}
