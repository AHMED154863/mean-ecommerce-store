import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CatalogService } from '../../services/catalog.service';
import { ProductCard } from '../../shared/product-card';
import { Category, Product, sellingPrice } from '../../models/models';

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatButtonModule, MatIconModule, ProductCard],
  templateUrl: './home.html',
})
export class Home {
  private readonly catalog = inject(CatalogService);
  private readonly destroyRef = inject(DestroyRef);

  readonly featured = signal<Product[]>([]);
  readonly newest = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly slide = signal(0);
  readonly loading = signal(true);

  readonly heroProduct = computed(() => {
    const products = this.featured();
    if (!products.length) return null;
    return products[this.slide() % products.length];
  });

  readonly heroPrice = computed(() => {
    const product = this.heroProduct();
    return product ? sellingPrice(product) : 0;
  });

  constructor() {
    this.catalog.featured().subscribe({
      next: (products) => {
        this.featured.set(products);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.catalog.newest().subscribe({ next: (products) => this.newest.set(products), error: () => {} });
    this.catalog.categories().subscribe({ next: (categories) => this.categories.set(categories), error: () => {} });

    const timer = setInterval(() => {
      if (this.featured().length > 1) {
        this.slide.update((index) => (index + 1) % this.featured().length);
      }
    }, 5000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  showSlide(index: number) {
    this.slide.set(index);
  }
}
