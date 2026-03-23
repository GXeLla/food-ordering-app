import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from "./components/header/header";
import { Products } from "./components/products/products";
import { Footer } from "./components/footer/footer";
import { Authservice } from './services/authservice';
import { ToastService } from './services/toastservice';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [Header, RouterOutlet, Footer, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('resto');
  private authService = inject(Authservice);
  public toastService = inject(ToastService);

  ngOnInit() {
    this.authService.checkLogin();
  }
}
