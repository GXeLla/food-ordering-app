import { Component, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Authservice } from '../../services/authservice';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  authService = inject(Authservice);

  registerForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(3)]],
    lastName: ['', [Validators.required, Validators.minLength(3)]],
    age: ['', [Validators.required, Validators.min(18)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    address: ['', [Validators.required]],
    phone: ['', [Validators.required]],
    zipcode: ['', [Validators.required]],
    gender: ['', [Validators.required]],
  });

  onSubmit() {
    if (this.registerForm.valid) {
      this.authService.signUp(this.registerForm);
    }
  }
}
