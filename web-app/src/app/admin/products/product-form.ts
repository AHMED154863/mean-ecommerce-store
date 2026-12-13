import { Component, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CatalogService } from '../../services/catalog.service';
import { NotifyService } from '../../core/notify.service';
import { apiErrorMessage } from '../../core/api-error';
import { Brand, Category, Product } from '../../models/models';

@Component({
  selector: 'app-product-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './product-form.html',
})
export class ProductForm {
  readonly id = input<string>();

  private readonly fb = inject(FormBuilder);
  private readonly catalog = inject(CatalogService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);
  readonly brands = signal<Brand[]>([]);
  readonly saving = signal(false);
  readonly isEdit = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    shortDescription: ['', [Validators.required, Validators.minLength(10)]],
    description: ['', [Validators.required, Validators.minLength(30)]],
    price: [0, [Validators.required, Validators.min(1)]],
    discount: [0, [Validators.min(0), Validators.max(90)]],
    categoryId: ['', [Validators.required]],
    brandId: ['', [Validators.required]],
    isFeatured: [false],
    newProduct: [false],
    images: this.fb.array([this.fb.nonNullable.control('')]),
  });

  get images(): FormArray {
    return this.form.controls.images;
  }

  ngOnInit() {
    this.catalog.categories().subscribe({ next: (categories) => this.categories.set(categories), error: () => {} });
    this.catalog.brands().subscribe({ next: (brands) => this.brands.set(brands), error: () => {} });

    const id = this.id();
    if (!id) return;

    this.isEdit.set(true);
    this.catalog.product(id).subscribe({
      next: (product: Product) => {
        this.form.patchValue({
          name: product.name,
          shortDescription: product.shortDescription,
          description: product.description,
          price: product.price,
          discount: product.discount ?? 0,
          categoryId: product.categoryId,
          brandId: product.brandId,
          isFeatured: product.isFeatured,
          newProduct: product.newProduct,
        });
        this.images.clear();
        const images = product.images.length ? product.images : [''];
        images.forEach((image) => this.images.push(this.fb.nonNullable.control(image)));
      },
      error: (error) => this.notify.error(apiErrorMessage(error)),
    });
  }

  addImage() {
    this.images.push(this.fb.nonNullable.control(''));
  }

  removeImage(index: number) {
    if (this.images.length === 1) {
      this.images.at(0).setValue('');
      return;
    }
    this.images.removeAt(index);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload: Partial<Product> = {
      name: value.name.trim(),
      shortDescription: value.shortDescription.trim(),
      description: value.description.trim(),
      price: Number(value.price),
      discount: Number(value.discount ?? 0),
      categoryId: value.categoryId,
      brandId: value.brandId,
      isFeatured: value.isFeatured,
      newProduct: value.newProduct,
      images: (value.images as string[]).map((image) => image.trim()).filter(Boolean),
    };

    this.saving.set(true);
    const id = this.id();
    const request = id ? this.catalog.updateProduct(id, payload) : this.catalog.createProduct(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.notify.success(id ? 'Product updated' : 'Product created');
        void this.router.navigate(['/admin/products']);
      },
      error: (error) => {
        this.saving.set(false);
        this.notify.error(apiErrorMessage(error));
      },
    });
  }
}
