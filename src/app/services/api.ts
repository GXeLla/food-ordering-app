import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from './toastservice';
import { find, Observable, Observer } from 'rxjs';
import { ICart, IProductData } from '../interfaces';
import { QueueAction } from 'rxjs/internal/scheduler/QueueAction';

@Injectable({
  providedIn: 'root',
})
export class Api {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'https://restaurant.stepprojects.ge/api/Products/GetAll';
  private toastService = inject(ToastService);

  products = signal<IProductData[]>([]);
  // initialize cart from localStorage so added items persist and are visible
  cartItems = signal<ICart[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);

  totalPrice = computed(() => {
    return this.cartItems().reduce((sum, item) => sum + item.price * item.quantity, 0);
  });

  totalItems = computed(() => {
    return this.cartItems().reduce((sum, item) => sum + item.quantity, 0);
  });

  //loadProducts(): Observable<IProductData[]> {
  //return this.http.get<IProductData[]>(this.apiUrl)
  //}

  loadProducts() {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<IProductData[]>(`${this.apiUrl}`).subscribe({
      next: (data) => {
        this.products.set(data || []);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('loading products failed');
        console.error('loading products failed', err);
        this.loading.set(false);
      },
    });
  }

  loadCart() {
    // Load cart from localStorage when cart view initializes.
    this.loading.set(false);
    this.error.set(null);
    try {
      const raw = localStorage.getItem('cartItems');
      if (raw) {
        const parsed = JSON.parse(raw) as ICart[];
        this.cartItems.set(parsed || []);
        return;
      }
    } catch (e) {
      console.warn('failed to read cart from storage', e);
    }
    this.cartItems.set([]);
  }

  private findCartItem(productData: IProductData): ICart | undefined {
    return this.cartItems().find((item) => item.id === productData.id);
  }
  addToCart(product: IProductData) {
    // Require login before allowing add-to-cart
    const isLoggedIn = !!localStorage.getItem('token');
    // typeof localStorage !== 'undefined' && localStorage.getItem('isLoggedIn') === 'true'; თუ გინდა ის ლოგგედ ინი გამოიყენო მარა ტოკენი უფრო სწორი გამოყენებაა
    if (!isLoggedIn) {
      this.toastService.show('Please login to add items to your cart.', 'error');
      this.router.navigate(['/login']);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const existingItem = this.findCartItem(product);

    if (existingItem) {
      const updatedItems = this.cartItems().map((item) =>
        item.id === existingItem.id ? { ...item, quantity: item.quantity + 1 } : item,
      );
      this.cartItems.set(updatedItems);
      this.persistCart();
      this.loading.set(false);
    } else {
      const newItem: ICart = { ...product, quantity: 1 };
      this.cartItems.set([...this.cartItems(), newItem]);
      this.persistCart();
      this.loading.set(false);
    }
  }

  increaseQuantity(itemId: number) {
    this.loading.set(true);
    this.error.set(null);

    const item = this.cartItems().find((p) => p.id === itemId);
    if (!item) {
      this.loading.set(false);
      return;
    }

    const updatedItems = this.cartItems().map((i) =>
      i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i,
    );
    this.cartItems.set(updatedItems);
    this.persistCart();
    this.loading.set(false);
  }
  decreseQuantity(itemId: number) {
    this.loading.set(true);
    this.error.set(null);

    const item = this.cartItems().find((p) => p.id === itemId);

    if (!item) {
      this.loading.set(false);
      return;
    }
    if (item.quantity <= 1) {
      this.removeFromCart(itemId);
      return;
    }

    const updatedItems = this.cartItems().map((i) =>
      i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i,
    );
    this.cartItems.set(updatedItems);
    this.persistCart();
    this.loading.set(false);
  }

  removeFromCart(itemId: number) {
    this.loading.set(true);
    this.error.set(null);

    const updatedItems = this.cartItems().filter((p) => p.id !== itemId);
    this.cartItems.set(updatedItems);
    this.persistCart();
    this.loading.set(false);
  }

  persistCart(): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem('cartItems', JSON.stringify(this.cartItems()));
    } catch (e) {
      console.warn('failed to persist cart', e);
    }
  }

  // Simple checkout implementation: store orders in localStorage and clear cart
  // Accepts optional payment details to be saved with the order
  checkout(payment?: {
    cardNumber: string;
    cardName: string;
    expiry: string;
    cvv: string;
  }): boolean {
    if (this.cartItems().length === 0) {
      window.alert('Your cart is empty. Add items before purchasing.');
      return false;
    }

    try {
      this.loading.set(true);

      const order = {
        items: this.cartItems(),
        totalItems: this.totalItems(),
        totalPrice: this.totalPrice(),
        payment: payment || null,
        createdAt: new Date().toISOString(),
      };

      const raw = localStorage.getItem('orders');
      const orders = raw ? (JSON.parse(raw) as any[]) : [];
      orders.push(order);
      localStorage.setItem('orders', JSON.stringify(orders));

      // clear cart
      this.cartItems.set([]);
      this.persistCart();

      this.loading.set(false);
      this.toastService.show('Thank you! Purchase successful.', 'success');
      return true;
    } catch (e) {
      console.error('Checkout failed', e);
      this.loading.set(false);
      this.toastService.show('Purchase failed. Please try again.', 'error');
      return false;
    }
  }
}
