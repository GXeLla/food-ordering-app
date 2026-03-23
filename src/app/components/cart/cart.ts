import { Component, inject, signal, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // დაამატე ფორმებისთვის თუ გჭირდება

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  public apiService = inject(Api);

  paymentModalOpen = signal(false);
  paymentCardNumber = signal('');
  paymentName = signal('');
  paymentExpiry = signal('');
  paymentCvv = signal('');
  paymentError = signal('');
  successMessage = signal('');

  ngOnInit() {
    this.apiService.loadCart();
  }

  onRemoveItem(itemId: number) {
    this.apiService.removeFromCart(itemId);
  }

  onIncreaseQTY(itemId: number) {
    this.apiService.increaseQuantity(itemId);
  }

  onDecreaseQTY(itemId: number) {
    this.apiService.decreseQuantity(itemId);
  }

  openPayment() {
    this.paymentError.set('');
    this.paymentModalOpen.set(true);
  }

  closePayment() {
    this.paymentModalOpen.set(false);
  }

  trackById(index: number, item: any) {
    return item.id;
  }

  submitPayment() {
    const num = this.paymentCardNumber().replace(/\s+/g, '');
    const name = this.paymentName().trim();
    const expiry = this.paymentExpiry().trim();
    const cvv = this.paymentCvv().trim();

    // ვალიდაცია
    if (!/^[0-9]{13,19}$/.test(num)) {
      this.paymentError.set('Invalid card number');
      return;
    }
    if (!name || !/^(0[1-9]|1[0-2])\/(\d{2})$/.test(expiry) || !/^[0-9]{3,4}$/.test(cvv)) {
      this.paymentError.set('Please fill all fields correctly');
      return;
    }

    const ok = this.apiService.checkout({ cardNumber: num, cardName: name, expiry, cvv });
    if (ok) {
      this.closePayment();
      this.successMessage.set('🎉 Purchase successful! Thank you for your order.');

      // reset inputs
      this.paymentCardNumber.set('');
      this.paymentName.set('');
      this.paymentExpiry.set('');
      this.paymentCvv.set('');

      // clear success message after 5 seconds
      setTimeout(() => this.successMessage.set(''), 5000);
    }
  }
}
