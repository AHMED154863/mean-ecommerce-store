import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Brand, Category, PagedProducts, Product, ProductQuery } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api`;

  products(query: ProductQuery = {}) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<PagedProducts>(`${this.api}/product`, { params });
  }

  featured() {
    return this.http.get<Product[]>(`${this.api}/product/featured`);
  }

  newest() {
    return this.http.get<Product[]>(`${this.api}/product/new`);
  }

  product(id: string) {
    return this.http.get<Product>(`${this.api}/product/${id}`);
  }

  categories() {
    return this.http.get<Category[]>(`${this.api}/category`);
  }

  brands() {
    return this.http.get<Brand[]>(`${this.api}/brand`);
  }

  createCategory(name: string) {
    return this.http.post<Category>(`${this.api}/category`, { name });
  }

  updateCategory(id: string, name: string) {
    return this.http.put<Category>(`${this.api}/category/${id}`, { name });
  }

  deleteCategory(id: string) {
    return this.http.delete(`${this.api}/category/${id}`);
  }

  createBrand(name: string) {
    return this.http.post<Brand>(`${this.api}/brand`, { name });
  }

  updateBrand(id: string, name: string) {
    return this.http.put<Brand>(`${this.api}/brand/${id}`, { name });
  }

  deleteBrand(id: string) {
    return this.http.delete(`${this.api}/brand/${id}`);
  }

  createProduct(product: Partial<Product>) {
    return this.http.post<Product>(`${this.api}/product`, product);
  }

  updateProduct(id: string, product: Partial<Product>) {
    return this.http.put<Product>(`${this.api}/product/${id}`, product);
  }

  deleteProduct(id: string) {
    return this.http.delete(`${this.api}/product/${id}`);
  }
}
