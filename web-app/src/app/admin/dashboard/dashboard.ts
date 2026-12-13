import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CatalogService } from '../../services/catalog.service';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/models';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly catalog = inject(CatalogService);
  private readonly orderService = inject(OrderService);

  readonly products = signal(0);
  readonly categories = signal(0);
  readonly brands = signal(0);
  readonly orders = signal<Order[]>([]);

  readonly revenue = computed(() =>
    this.orders()
      .filter((order) => order.status !== 'In Progress')
      .reduce((sum, order) => sum + order.totalAmount, 0),
  );
  readonly pending = computed(() => this.orders().filter((order) => order.status === 'In Progress').length);
  readonly recent = computed(() => this.orders().slice(0, 5));

  ngOnInit() {
    this.catalog.products({ pageSize: 1 }).subscribe({ next: (result) => this.products.set(result.total), error: () => {} });
    this.catalog.categories().subscribe({ next: (categories) => this.categories.set(categories.length), error: () => {} });
    this.catalog.brands().subscribe({ next: (brands) => this.brands.set(brands.length), error: () => {} });
    this.orderService.allOrders().subscribe({ next: (orders) => this.orders.set(orders), error: () => {} });
  }

  customerName(order: Order): string {
    const user = order.userId;
    if (user && typeof user === 'object') return user.name;
    return 'Customer';
  }
}
