import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-600 to-primary-800 py-12 px-4">
      <div class="max-w-md w-full">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-white/10 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-white">Create Account</h1>
          <p class="text-primary-200 mt-2">Start your learning journey today</p>
        </div>

        <!-- Register Card -->
        <div class="card">
          <div class="card-body">
            @if (errorMessage) {
              <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                {{ errorMessage }}
              </div>
            }

            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                  <input 
                    type="text" 
                    formControlName="firstName"
                    class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="John">
                  @if (registerForm.get('firstName')?.touched && registerForm.get('firstName')?.errors?.['required']) {
                    <p class="text-red-500 text-xs mt-1">First name is required</p>
                  }
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                  <input 
                    type="text" 
                    formControlName="lastName"
                    class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Doe">
                  @if (registerForm.get('lastName')?.touched && registerForm.get('lastName')?.errors?.['required']) {
                    <p class="text-red-500 text-xs mt-1">Last name is required</p>
                  }
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                  type="email" 
                  formControlName="email"
                  class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="you@example.com">
                @if (registerForm.get('email')?.touched && registerForm.get('email')?.errors?.['required']) {
                  <p class="text-red-500 text-xs mt-1">Email is required</p>
                }
                @if (registerForm.get('email')?.touched && registerForm.get('email')?.errors?.['email']) {
                  <p class="text-red-500 text-xs mt-1">Please enter a valid email</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input 
                  type="password" 
                  formControlName="password"
                  class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="••••••••">
                @if (registerForm.get('password')?.touched && registerForm.get('password')?.errors?.['required']) {
                  <p class="text-red-500 text-xs mt-1">Password is required</p>
                }
                @if (registerForm.get('password')?.touched && registerForm.get('password')?.errors?.['minlength']) {
                  <p class="text-red-500 text-xs mt-1">Password must be at least 8 characters</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                <input 
                  type="password" 
                  formControlName="confirmPassword"
                  class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="••••••••">
                @if (registerForm.get('confirmPassword')?.touched && registerForm.errors?.['passwordMismatch']) {
                  <p class="text-red-500 text-xs mt-1">Passwords do not match</p>
                }
              </div>

              <button 
                type="submit" 
                [disabled]="isLoading || registerForm.invalid"
                class="btn-primary w-full py-3">
                @if (isLoading) {
                  <svg class="animate-spin h-5 w-5 mr-2 inline" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                } @else {
                  Create Account
                }
              </button>
            </form>

            <div class="mt-6 text-center">
              <p class="text-slate-500 text-sm">
                Already have an account? 
                <a routerLink="/login" class="text-primary-600 hover:text-primary-700 font-medium">Sign in</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoading = false;
  errorMessage = '';

  registerForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  async onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const { firstName, lastName, email, password } = this.registerForm.value;
      await this.authService.register({ email, password, firstName, lastName });
      this.router.navigate(['/dashboard']);
    } catch (err: any) {
      this.errorMessage = err.message || 'Registration failed. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }
}
