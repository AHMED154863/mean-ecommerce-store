import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Address, Order, OrderStatus } from '../models/models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api`;

  placeOrder(address: Address) {
    return this.http.post<{ message: string; order: Order }>(`${this.api}/customer/order`, {
      address,
      paymentType: 'cash',
    });
  }

  myOrders() {
    return this.http.get<Order[]>(`${this.api}/customer/order`);
  }

  allOrders() {
    return this.http.get<Order[]>(`${this.api}/admin/order`);
  }

  updateStatus(id: string, status: OrderStatus) {
    return this.http.patch<Order>(`${this.api}/admin/order/${id}`, { status });
  }
}
