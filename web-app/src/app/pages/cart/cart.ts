import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { NotifyService } from '../../core/notify.service';
import { apiErrorMessage } from '../../core/api-error';

@Component({
  selector: 'app-cart',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: './cart.html',
})
export class CartPage {
  private readonly fb = inject(FormBuilder);
  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  readonly cart = inject(CartService);
  readonly step = signal(0);
  readonly placing = signal(false);

  readonly addressForm = this.fb.nonNullable.group({
    address1: ['', [Validators.required, Validators.minLength(5)]],
    address2: [''],
    city: ['', [Validators.required]],
    pinCode: ['', [Validators.required, Validators.pattern(/^[0-9]{3,10}$/)]],
  });

  readonly delivery = computed(() => (this.cart.totalAmount() >= 100 ? 0 : 8));
  readonly grandTotal = computed(() => this.cart.totalAmount() + this.delivery());

  ngOnInit() {
    this.cart.refresh();
  }

  changeQuantity(productId: string, quantity: number) {
    if (quantity < 1) return;
    this.cart.setQuantity(productId, quantity);
  }

  remove(productId: string) {
    this.cart.remove(productId);
  }

  goToStep(step: number) {
    this.step.set(step);
  }

  continueToPayment() {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    this.step.set(2);
  }

  placeOrder() {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      this.step.set(1);
      return;
    }

    this.placing.set(true);
    this.orderService.placeOrder(this.addressForm.getRawValue()).subscribe({
      next: () => {
        this.placing.set(false);
        this.cart.reset();
        this.notify.success('Order placed. Thank you!');
        void this.router.navigate(['/orders']);
      },
      error: (error) => {
        this.placing.set(false);
        this.notify.error(apiErrorMessage(error));
      },
    });
  }
}
