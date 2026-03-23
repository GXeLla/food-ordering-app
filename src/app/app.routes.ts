import { Routes } from '@angular/router';
import { Products } from './components/products/products';
import { Home } from './components/home/home';
import { Cart } from './components/cart/cart';
import { Login } from './components/login/login';
import { Register } from './components/register/register';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  }, {
    path: 'products',
    component: Products,
  }, {
    path: 'cart',
    component: Cart,
  }, {
    path: 'login',
    component: Login,
  }, {
    path: 'register',
    component: Register,
  }, {
    path: '**',
    redirectTo: ''
  }
];
