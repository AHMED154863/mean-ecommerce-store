import { AfterViewInit, ChangeDetectorRef, Component, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CatalogService } from '../../services/catalog.service';
import { NotifyService } from '../../core/notify.service';
import { apiErrorMessage } from '../../core/api-error';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { Category } from '../../models/models';

@Component({
  selector: 'app-categories-list',
  imports: [RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSortModule, MatTableModule],
  templateUrl: './categories-list.html',
})
export class CategoriesList implements AfterViewInit {
  private readonly catalog = inject(CatalogService);
  private readonly notify = inject(NotifyService);
  private readonly dialog = inject(MatDialog);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly columns = ['name', 'actions'];
  readonly dataSource = new MatTableDataSource<Category>([]);
  readonly loading = signal(true);

  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.load();
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
  }

  load() {
    this.loading.set(true);
    this.catalog.categories().subscribe({
      next: (categories) => {
        this.dataSource.data = categories;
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

  confirmDelete(category: Category) {
    this.dialog
      .open(ConfirmDialog, {
        data: {
          title: 'Delete category',
          message: `Delete "${category.name}"? Products in this category must be moved first.`,
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) return;
        this.catalog.deleteCategory(category._id).subscribe({
          next: () => {
            this.notify.success('Category deleted');
            this.load();
          },
          error: (error) => this.notify.error(apiErrorMessage(error)),
        });
      });
  }
}
