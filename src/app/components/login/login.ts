import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Authservice, ILoginRequest } from '../../services/authservice';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  // სერვისის ინექცია
  authService = inject(Authservice);

  // მონაცემების სიგნალი
  loginData = signal<ILoginRequest>({
    email: '',
    password: '',
  });

  // ელფოსტის განახლება
  updateEmail(email: string) {
    this.loginData.update((prev) => ({ ...prev, email }));
  }

  // პაროლის განახლება
  updatePassword(password: string) {
    this.loginData.update((prev) => ({ ...prev, password }));
  }

  // ფორმის გაგზავნა
  onSubmit(form: NgForm) {
    if (form.valid) {
      // ვაწვდით სიგნალში არსებულ მონაცემებს სერვისის signIn მეთოდს
      this.authService.signIn(this.loginData());
    } else {
      this.authService.errorMessage.set('გთხოვთ, შეავსოთ ფორმა სწორად');
    }
  }
}
