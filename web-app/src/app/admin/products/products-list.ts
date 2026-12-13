import { AfterViewInit, ChangeDetectorRef, Component, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CatalogService } from '../../services/catalog.service';
import { NotifyService } from '../../core/notify.service';
import { apiErrorMessage } from '../../core/api-error';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { Product } from '../../models/models';

@Component({
  selector: 'app-products-list',
  imports: [
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
  ],
  templateUrl: './products-list.html',
})
export class ProductsList implements AfterViewInit {
  private readonly catalog = inject(CatalogService);
  private readonly notify = inject(NotifyService);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly columns = ['product', 'price', 'discount', 'flags', 'actions'];
  readonly dataSource = new MatTableDataSource<Product>([]);
  readonly loading = signal(true);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.load();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (product, column) =>
      column === 'product' ? product.name.toLowerCase() : (product[column as keyof Product] as string | number) ?? '';
  }

  load() {
    this.loading.set(true);
    this.catalog.products({ pageSize: 48 }).subscribe({
      next: (result) => {
        this.dataSource.data = result.items;
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.loading.set(false);
        this.notify.error(apiErrorMessage(error));
      },
    });
  }

  applyFilter(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }

  confirmDelete(product: Product) {
    this.dialog
      .open(ConfirmDialog, {
        data: { title: 'Delete product', message: `Delete "${product.name}"? This cannot be undone.` },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) return;
        this.catalog.deleteProduct(product._id).subscribe({
          next: () => {
            this.notify.success('Product deleted');
            this.load();
          },
          error: (error) => this.notify.error(apiErrorMessage(error)),
        });
      });
  }
}
