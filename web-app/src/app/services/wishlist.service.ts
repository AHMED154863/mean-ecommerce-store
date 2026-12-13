import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Product } from '../models/models';
import { AuthService } from '../core/auth.service';
import { NotifyService } from '../core/notify.service';
import { apiErrorMessage } from '../core/api-error';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly baseUrl = `${environment.apiUrl}/api/customer/wishlist`;

  readonly items = signal<Product[]>([]);
  readonly productIds = computed(() => new Set(this.items().map((product) => product._id)));

  refresh() {
    if (!this.auth.isLoggedIn()) {
      this.items.set([]);
      return;
    }
    this.http.get<Product[]>(this.baseUrl).subscribe({
      next: (products) => this.items.set(products),
      error: () => this.items.set([]),
    });
  }

  toggle(productId: string) {
    const inWishlist = this.productIds().has(productId);
    const request = inWishlist
      ? this.http.delete(`${this.baseUrl}/${productId}`)
      : this.http.post(`${this.baseUrl}/${productId}`, {});

    request.subscribe({
      next: () => {
        this.refresh();
        this.notify.success(inWishlist ? 'Removed from wishlist' : 'Saved to wishlist');
      },
      error: (error) => this.notify.error(apiErrorMessage(error)),
    });
  }

  reset() {
    this.items.set([]);
  }
}
