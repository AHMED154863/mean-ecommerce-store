import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header';
import { Footer } from './layout/footer';
import { AuthService } from './core/auth.service';
import { CartService } from './services/cart.service';
import { WishlistService } from './services/wishlist.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly wishlist = inject(WishlistService);

  constructor() {
    // Keep the cart and wishlist in step with whoever is signed in.
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.cart.refresh();
        this.wishlist.refresh();
      } else {
        this.cart.reset();
        this.wishlist.reset();
      }
    });

    this.auth.refreshProfile();
  }
}
