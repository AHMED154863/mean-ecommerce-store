import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/auth.service';
import { CartService } from '../services/cart.service';
import { WishlistService } from '../services/wishlist.service';
import { Product, sellingPrice } from '../models/models';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, MatIconModule],
  templateUrl: './product-card.html',
})
export class ProductCard {
  readonly product = input.required<Product>();

  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);

  readonly price = computed(() => sellingPrice(this.product()));
  readonly inCart = computed(() => this.cart.productIds().has(this.product()._id));
  readonly saved = computed(() => this.wishlist.productIds().has(this.product()._id));

  private requireAccount(target: string): boolean {
    if (this.auth.isLoggedIn()) return true;
    void this.router.navigate(['/login'], { queryParams: { redirect: target } });
    return false;
  }

  addToCart() {
    if (!this.requireAccount('/cart')) return;
    this.cart.add(this.product()._id, 1);
  }

  toggleWishlist() {
    if (!this.requireAccount('/wishlist')) return;
    this.wishlist.toggle(this.product()._id);
  }
}
