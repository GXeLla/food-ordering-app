import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Authservice } from '../../services/authservice';
import { Api } from '../../services/api';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private router = inject(Router);

  authService = inject(Authservice);
  apiService = inject(Api);
  public menuOpen = signal(false);

  toggleMenu() {
    this.menuOpen.update((val) => !val);
  }

  closeMenu() {
    this.menuOpen.set(false);
  }

  logout() {
    this.authService.logout();
    this.apiService.cartItems.set([]);
    this.closeMenu();
  }
  goHome() {
    this.router.navigate(['/']);
  }
}
