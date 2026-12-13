import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Cart, CartItem } from '../models/models';
import { AuthService } from '../core/auth.service';
import { NotifyService } from '../core/notify.service';
import { apiErrorMessage } from '../core/api-error';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly baseUrl = `${environment.apiUrl}/api/customer/cart`;

  readonly items = signal<CartItem[]>([]);
  readonly totalAmount = signal(0);
  readonly pending = signal(false);

  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly productIds = computed(() => new Set(this.items().map((item) => item.product._id)));

  refresh() {
    if (!this.auth.isLoggedIn()) {
      this.items.set([]);
      this.totalAmount.set(0);
      return;
    }
    this.http.get<Cart>(this.baseUrl).subscribe({
      next: (cart) => {
        this.items.set(cart.items);
        this.totalAmount.set(cart.totalAmount);
      },
      error: () => {
        this.items.set([]);
        this.totalAmount.set(0);
      },
    });
  }

  add(productId: string, quantity = 1) {
    this.pending.set(true);
    this.http.post(`${this.baseUrl}/${productId}`, { quantity }).subscribe({
      next: () => {
        this.pending.set(false);
        this.refresh();
        this.notify.success('Added to cart');
      },
      error: (error) => {
        this.pending.set(false);
        this.notify.error(apiErrorMessage(error));
      },
    });
  }

  setQuantity(productId: string, quantity: number) {
    this.pending.set(true);
    this.http.put(`${this.baseUrl}/${productId}`, { quantity }).subscribe({
      next: () => {
        this.pending.set(false);
        this.refresh();
      },
      error: (error) => {
        this.pending.set(false);
        this.notify.error(apiErrorMessage(error));
      },
    });
  }

  remove(productId: string) {
    this.http.delete(`${this.baseUrl}/${productId}`).subscribe({
      next: () => {
        this.refresh();
        this.notify.success('Removed from cart');
      },
      error: (error) => this.notify.error(apiErrorMessage(error)),
    });
  }

  reset() {
    this.items.set([]);
    this.totalAmount.set(0);
  }
}
