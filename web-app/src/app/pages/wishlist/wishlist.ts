import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { WishlistService } from '../../services/wishlist.service';
import { ProductCard } from '../../shared/product-card';

@Component({
  selector: 'app-wishlist',
  imports: [RouterLink, MatButtonModule, MatIconModule, ProductCard],
  templateUrl: './wishlist.html',
})
export class Wishlist {
  readonly wishlist = inject(WishlistService);

  ngOnInit() {
    this.wishlist.refresh();
  }
}
