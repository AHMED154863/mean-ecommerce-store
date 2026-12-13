import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule],
  template: `
    <div class="mx-auto w-full max-w-lg px-4 py-24 text-center">
      <p class="text-6xl font-semibold text-slate-200">404</p>
      <h1 class="mt-4 text-2xl font-semibold text-slate-900">This page does not exist</h1>
      <p class="mt-2 text-sm text-slate-500">The link may be old, or the page may have moved.</p>
      <a mat-flat-button routerLink="/" class="!mt-6 !rounded-full">Back to the store</a>
    </div>
  `,
})
export class NotFound {}
