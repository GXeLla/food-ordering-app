import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastService } from './toastservice';

export interface ILoginRequest {
  email: string;
  password: string;
}

interface IRegisterRequest extends ILoginRequest {
  firstName: string;
  lastName: string;
  age: number;
  address: string;
  phone: string;
  zipcode: string;
  avatar: string;
  gender: 'MALE' | 'FEMALE';
}

@Injectable({
  providedIn: 'root',
})
export class Authservice {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toastSvc = inject(ToastService);
  private apiUrl = 'https://api.everrest.educata.dev/auth';

  isLoading = signal(false);
  errorMessage = signal('');
  isLoggedIn = signal(false);

  signUp(form: FormGroup) {
    if (form.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');

      const formData: IRegisterRequest = {
        ...form.value,
        age: Number(form.value.age),
        avatar: 'default-avatar.jpg',
      };

      this.http.post(`${this.apiUrl}/sign_up`, formData).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.toastSvc.show('რეგისტრაცია წარმატებით დასრულდა', 'success');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err.status === 409 ? 'ელფოსტა დაკავებულია' : 'რეგისტრაციის შეცდომა',
          );
        },
      });
    }
  }

  signIn(creds: ILoginRequest) {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.http.post<{ access_token: string }>(`${this.apiUrl}/sign_in`, creds).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.access_token) {
          localStorage.setItem('token', res.access_token);
          localStorage.setItem('isLoggedIn', 'true');
          this.isLoggedIn.set(true);
          this.toastSvc.show('ავტორიზაცია წარმატებულია', 'success');
          this.router.navigate(['/']);
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('მონაცემები არასწორია');
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        this.isLoggedIn.set(false); // იდეაში ეს სიგნალები არ გინდოდა ლოქალსტორეჯით შეგეძლო გეთამაშა....
      },
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.setItem('isLoggedIn', 'false');
    this.isLoggedIn.set(false);
    this.router.navigate(['/login']);
  }

  checkLogin(): boolean {
    const token = localStorage.getItem('token');
    const logged = !!token;
    this.isLoggedIn.set(logged);

    localStorage.setItem('isLoggedIn', logged ? 'true' : 'false');

    return logged;
  }
}
