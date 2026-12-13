import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductCard } from './product-card';
import { AuthService } from '../core/auth.service';
import { CartService } from '../services/cart.service';
import { WishlistService } from '../services/wishlist.service';
import { Product } from '../models/models';

@Component({ selector: 'app-test-stub', template: '' })
class RouteStub {}

const product: Product = {
  _id: 'p1',
  name: 'AeroPulse Over-Ear Headphones',
  shortDescription: 'Active noise cancelling, 40 hours of playback.',
  description: 'Long description.',
  price: 249,
  discount: 15,
  images: ['https://example.test/headphones.jpg'],
  isFeatured: true,
  newProduct: true,
  categoryId: 'c1',
  brandId: 'b1',
};

describe('ProductCard', () => {
  let added: string[];
  let toggled: string[];
  let signedIn: boolean;

  beforeEach(() => {
    added = [];
    toggled = [];
    signedIn = true;

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'login', component: RouteStub }]),
        {
          provide: CartService,
          useValue: {
            add: (id: string) => added.push(id),
            pending: signal(false),
            productIds: signal(new Set<string>()),
          },
        },
        {
          provide: WishlistService,
          useValue: {
            toggle: (id: string) => toggled.push(id),
            productIds: signal(new Set<string>()),
          },
        },
        { provide: AuthService, useValue: { isLoggedIn: () => signedIn } },
      ],
    });
  });

  async function render(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', product);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function buttonByText(root: HTMLElement, label: string): HTMLButtonElement | undefined {
    return Array.from(root.querySelectorAll('button')).find((button) =>
      button.textContent?.toLowerCase().includes(label.toLowerCase()),
    ) as HTMLButtonElement | undefined;
  }

  it('shows the name, the discounted price and the original price', async () => {
    const element = await render();
    const text = element.textContent ?? '';

    expect(text).toContain('AeroPulse Over-Ear Headphones');
    expect(text).toContain('$212'); // 249 with 15% off
    expect(text).toContain('$249');
    expect(text).toContain('-15%');
    expect(text).toContain('New');
  });

  it('adds the product to the cart when Add is clicked', async () => {
    const element = await render();
    buttonByText(element, 'Add')?.click();

    expect(added).toEqual(['p1']);
  });

  it('saves the product to the wishlist from the heart button', async () => {
    const element = await render();
    const heart = element.querySelector('button[aria-label]') as HTMLButtonElement;
    heart.click();

    expect(toggled).toEqual(['p1']);
  });

  it('sends a signed-out visitor to sign in instead of adding to the cart', async () => {
    signedIn = false;
    const element = await render();
    buttonByText(element, 'Add')?.click();

    expect(added).toEqual([]);
  });
});
