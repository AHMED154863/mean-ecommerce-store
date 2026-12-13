import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <div class="mx-auto w-full max-w-7xl px-4 py-8">
      <div class="flex flex-col gap-6 lg:flex-row">
        <aside class="w-full shrink-0 lg:w-56">
          <div class="rounded-2xl border border-slate-200 bg-white p-2">
            <p class="px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Admin</p>
            <nav class="flex flex-col gap-1">
              @for (link of links; track link.path) {
                <a
                  [routerLink]="link.path"
                  routerLinkActive="bg-slate-900 text-white"
                  [routerLinkActiveOptions]="{ exact: link.exact }"
                  class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  <mat-icon class="!h-5 !w-5 !text-[20px]">{{ link.icon }}</mat-icon>
                  {{ link.label }}
                </a>
              }
            </nav>
          </div>
        </aside>

        <section class="min-w-0 flex-1">
          <router-outlet />
        </section>
      </div>
    </div>
  `,
})
export class AdminLayout {
  readonly links = [
    { path: '/admin', label: 'Dashboard', icon: 'space_dashboard', exact: true },
    { path: '/admin/products', label: 'Products', icon: 'inventory_2', exact: false },
    { path: '/admin/categories', label: 'Categories', icon: 'category', exact: false },
    { path: '/admin/brands', label: 'Brands', icon: 'sell', exact: false },
    { path: '/admin/orders', label: 'Orders', icon: 'receipt_long', exact: false },
  ];
}
