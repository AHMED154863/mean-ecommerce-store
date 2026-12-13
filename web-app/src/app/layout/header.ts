import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../core/auth.service';
import { CartService } from '../services/cart.service';
import { WishlistService } from '../services/wishlist.service';
import { CatalogService } from '../services/catalog.service';
import { Category } from '../models/models';

@Component({
  selector: 'app-header',
  imports: [
    FormsModule,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
  ],
  templateUrl: './header.html',
})
export class Header {
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);

  readonly categories = signal<Category[]>([]);
  readonly searchTerm = signal('');

  constructor() {
    inject(CatalogService)
      .categories()
      .subscribe({ next: (categories) => this.categories.set(categories), error: () => this.categories.set([]) });
  }

  search() {
    const term = this.searchTerm().trim();
    void this.router.navigate(['/products'], { queryParams: term ? { search: term } : {} });
  }

  browseCategory(categoryId: string) {
    void this.router.navigate(['/products'], { queryParams: { categoryId } });
  }

  logout() {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
