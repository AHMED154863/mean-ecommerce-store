import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { OrderService } from '../../services/order.service';
import { Order, OrderStatus } from '../../models/models';

@Component({
  selector: 'app-orders',
  imports: [DatePipe, RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './orders.html',
})
export class Orders {
  private readonly orderService = inject(OrderService);

  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);

  ngOnInit() {
    this.orderService.myOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  statusClass(status: OrderStatus): string {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700';
      case 'Shipped':
        return 'bg-blue-50 text-blue-700';
      case 'Dispatched':
        return 'bg-amber-50 text-amber-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }
}
