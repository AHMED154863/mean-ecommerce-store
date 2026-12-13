import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { CatalogService } from '../../services/catalog.service';
import { ProductCard } from '../../shared/product-card';
import { Brand, Category, Product } from '../../models/models';

const DEFAULT_SORT = 'createdAt:desc';

@Component({
  selector: 'app-catalog',
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatSelectModule, ProductCard],
  templateUrl: './catalog.html',
})
export class Catalog {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);

  readonly categories = signal<Category[]>([]);
  readonly brands = signal<Brand[]>([]);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);

  readonly search = signal('');
  readonly categoryId = signal('');
  readonly brandId = signal('');
  readonly sort = signal(DEFAULT_SORT);
  readonly page = signal(1);
  readonly total = signal(0);
  readonly totalPages = signal(1);
  readonly pages = computed(() => Array.from({ length: this.totalPages() }, (_, index) => index + 1));

  readonly sortOptions = [
    { value: 'createdAt:desc', label: 'Newest first' },
    { value: 'price:asc', label: 'Price: low to high' },
    { value: 'price:desc', label: 'Price: high to low' },
    { value: 'name:asc', label: 'Name: A to Z' },
  ];

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      this.search.set(params.get('search') ?? '');
      this.categoryId.set(params.get('categoryId') ?? '');
      this.brandId.set(params.get('brandId') ?? '');
      this.sort.set(params.get('sort') ?? DEFAULT_SORT);
      this.page.set(Math.max(1, Number(params.get('page') ?? 1)));
      this.load();
    });

    this.catalog.categories().subscribe({ next: (categories) => this.categories.set(categories), error: () => {} });
    this.catalog.brands().subscribe({ next: (brands) => this.brands.set(brands), error: () => {} });
  }

  private load() {
    const [sortBy, sortOrder] = this.sort().split(':');
    this.loading.set(true);
    this.catalog
      .products({
        search: this.search(),
        categoryId: this.categoryId(),
        brandId: this.brandId(),
        sortBy,
        sortOrder: sortOrder === 'asc' ? 'asc' : 'desc',
        page: this.page(),
        pageSize: 9,
      })
      .subscribe({
        next: (result) => {
          this.products.set(result.items);
          this.total.set(result.total);
          this.totalPages.set(result.totalPages);
          this.loading.set(false);
        },
        error: () => {
          this.products.set([]);
          this.loading.set(false);
        },
      });
  }

  /** Every filter change rewrites the URL, so a filtered view is shareable. */
  apply(patch: { search?: string; categoryId?: string; brandId?: string; sort?: string; page?: number }) {
    const next = {
      search: patch.search ?? this.search(),
      categoryId: patch.categoryId ?? this.categoryId(),
      brandId: patch.brandId ?? this.brandId(),
      sort: patch.sort ?? this.sort(),
      page: patch.page ?? 1,
    };

    const queryParams: Record<string, string | number> = {};
    if (next.search) queryParams['search'] = next.search;
    if (next.categoryId) queryParams['categoryId'] = next.categoryId;
    if (next.brandId) queryParams['brandId'] = next.brandId;
    if (next.sort !== DEFAULT_SORT) queryParams['sort'] = next.sort;
    if (next.page > 1) queryParams['page'] = next.page;

    void this.router.navigate(['/products'], { queryParams });
  }

  clearFilters() {
    void this.router.navigate(['/products']);
  }

  get activeFilters(): number {
    return [this.search(), this.categoryId(), this.brandId()].filter(Boolean).length;
  }

  goToPage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.apply({ page });
  }
}
