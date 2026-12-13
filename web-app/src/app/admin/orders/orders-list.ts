import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { OrderService } from '../../services/order.service';
import { NotifyService } from '../../core/notify.service';
import { apiErrorMessage } from '../../core/api-error';
import { ORDER_STATUSES, Order, OrderStatus } from '../../models/models';

@Component({
  selector: 'app-orders-list',
  imports: [DatePipe, MatButtonModule, MatFormFieldModule, MatIconModule, MatSelectModule],
  templateUrl: './orders-list.html',
})
export class OrdersList {
  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotifyService);

  readonly statuses = ORDER_STATUSES;
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.orderService.allOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.notify.error(apiErrorMessage(error));
      },
    });
  }

  customerName(order: Order): string {
    const user = order.userId;
    return user && typeof user === 'object' ? user.name : 'Customer';
  }

  customerEmail(order: Order): string {
    const user = order.userId;
    return user && typeof user === 'object' ? user.email : '';
  }

  updateStatus(order: Order, status: OrderStatus) {
    if (status === order.status) return;
    this.orderService.updateStatus(order._id, status).subscribe({
      next: () => {
        this.notify.success(`Order marked ${status}`);
        this.load();
      },
      error: (error) => this.notify.error(apiErrorMessage(error)),
    });
  }
}
