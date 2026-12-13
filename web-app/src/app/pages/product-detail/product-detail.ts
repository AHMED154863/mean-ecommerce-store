import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../services/cart.service';
import { CatalogService } from '../../services/catalog.service';
import { WishlistService } from '../../services/wishlist.service';
import { ProductCard } from '../../shared/product-card';
import { Product, sellingPrice } from '../../models/models';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, MatButtonModule, MatIconModule, ProductCard],
  templateUrl: './product-detail.html',
})
export class ProductDetail {
  readonly id = input.required<string>();

  private readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);

  readonly product = signal<Product | null>(null);
  readonly similar = signal<Product[]>([]);
  readonly mainImage = signal('');
  readonly quantity = signal(1);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  readonly price = computed(() => {
    const product = this.product();
    return product ? sellingPrice(product) : 0;
  });
  readonly inCart = computed(() => {
    const product = this.product();
    return product ? this.cart.productIds().has(product._id) : false;
  });
  readonly saved = computed(() => {
    const product = this.product();
    return product ? this.wishlist.productIds().has(product._id) : false;
  });

  ngOnInit() {
    this.catalog.product(this.id()).subscribe({
      next: (product) => {
        this.product.set(product);
        this.mainImage.set(product.images[0] ?? '');
        this.loading.set(false);
        this.loadSimilar(product);
      },
      error: () => {
        this.loading.set(false);
        this.notFound.set(true);
      },
    });
  }

  private loadSimilar(product: Product) {
    this.catalog.products({ categoryId: product.categoryId, pageSize: 4 }).subscribe({
      next: (result) => this.similar.set(result.items.filter((item) => item._id !== product._id).slice(0, 4)),
      error: () => this.similar.set([]),
    });
  }

  private requireAccount(target: string): boolean {
    if (this.auth.isLoggedIn()) return true;
    void this.router.navigate(['/login'], { queryParams: { redirect: target } });
    return false;
  }

  addToCart() {
    const product = this.product();
    if (!product || !this.requireAccount('/cart')) return;
    this.cart.add(product._id, this.quantity());
  }

  toggleWishlist() {
    const product = this.product();
    if (!product || !this.requireAccount('/wishlist')) return;
    this.wishlist.toggle(product._id);
  }

  changeQuantity(delta: number) {
    this.quantity.update((quantity) => Math.min(99, Math.max(1, quantity + delta)));
  }
}
