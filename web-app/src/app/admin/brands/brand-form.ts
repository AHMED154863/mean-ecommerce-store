import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CatalogService } from '../../services/catalog.service';
import { NotifyService } from '../../core/notify.service';
import { apiErrorMessage } from '../../core/api-error';

@Component({
  selector: 'app-brand-form',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './brand-form.html',
})
export class BrandForm {
  readonly id = input<string>();

  private readonly fb = inject(FormBuilder);
  private readonly catalog = inject(CatalogService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  readonly saving = signal(false);
  readonly isEdit = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.isEdit.set(true);
    this.catalog.brands().subscribe({
      next: (brands) => {
        const brand = brands.find((item) => item._id === id);
        if (brand) this.form.setValue({ name: brand.name });
      },
      error: (error) => this.notify.error(apiErrorMessage(error)),
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const name = this.form.getRawValue().name.trim();
    const id = this.id();
    const request = id ? this.catalog.updateBrand(id, name) : this.catalog.createBrand(name);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.notify.success(id ? 'Brand updated' : 'Brand added');
        void this.router.navigate(['/admin/brands']);
      },
      error: (error) => {
        this.saving.set(false);
        this.notify.error(apiErrorMessage(error));
      },
    });
  }
}
