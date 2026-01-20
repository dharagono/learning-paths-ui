import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

const environment = { apiUrl: 'http://localhost:5000' };

@Component({
    selector: 'app-create-user',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    template: `
    <div class="p-6 max-w-2xl">
      <header class="mb-8">
        <a routerLink="/admin/users" class="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">← Back to Users</a>
        <h1 class="text-2xl font-bold text-slate-800">Create User</h1>
        <p class="text-slate-500">Add a new user to the system</p>
      </header>

      @if (errorMessage()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {{ errorMessage() }}
        </div>
      }

      @if (createdUser()) {
        <div class="card p-6 mb-6 bg-green-50 border-green-200">
          <h3 class="font-bold text-green-800 mb-2">✓ User Created Successfully</h3>
          <p class="text-green-700 mb-4">Send these credentials to the user:</p>
          <div class="bg-white p-4 rounded-lg border border-green-200 font-mono text-sm">
            <p><span class="text-slate-500">Email:</span> {{ createdUser()!.email }}</p>
            <p><span class="text-slate-500">Password:</span> {{ createdUser()!.temporaryPassword }}</p>
          </div>
          <p class="text-sm text-green-600 mt-3">The user will be prompted to change their password on first login.</p>
          <div class="mt-4">
            <a routerLink="/admin/users" class="btn-primary">Back to Users</a>
          </div>
        </div>
      } @else {
        <div class="card">
          <div class="card-header">
            <h2 class="font-bold">User Information</h2>
          </div>
          <div class="card-body">
            <form [formGroup]="userForm" (ngSubmit)="createUser()" class="space-y-4">
              <div class="grid md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
                  <input type="text" formControlName="firstName"
                         class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
                  <input type="text" formControlName="lastName"
                         class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                <input type="email" formControlName="email"
                       class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Role *</label>
                <select formControlName="role"
                        class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
                  <option value="Student">Student</option>
                  <option value="Instructor">Instructor</option>
                  <option value="Admin">Administrator</option>
                </select>
                <p class="text-xs text-slate-500 mt-1">
                  @if (userForm.get('role')?.value === 'Instructor') {
                    Instructors can create and manage their own courses.
                  } @else if (userForm.get('role')?.value === 'Admin') {
                    Administrators have full access to all system features.
                  } @else {
                    Students can enroll and take courses.
                  }
                </p>
              </div>

              <div class="flex items-center gap-2">
                <input type="checkbox" formControlName="sendEmail" id="sendEmail" 
                       class="rounded border-slate-300 text-primary-600 focus:ring-primary-500">
                <label for="sendEmail" class="text-sm text-slate-700">Send welcome email with credentials</label>
              </div>

              <div class="flex gap-3 pt-4">
                <button type="submit" [disabled]="isCreating() || userForm.invalid" class="btn-primary">
                  @if (isCreating()) {
                    Creating...
                  } @else {
                    Create User
                  }
                </button>
                <a routerLink="/admin/users" class="btn-secondary">Cancel</a>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `
})
export class CreateUserComponent {
    private fb = inject(FormBuilder);
    private http = inject(HttpClient);
    private router = inject(Router);

    isCreating = signal(false);
    errorMessage = signal('');
    createdUser = signal<{ email: string; temporaryPassword: string } | null>(null);

    userForm: FormGroup = this.fb.group({
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        role: ['Student', Validators.required],
        sendEmail: [true]
    });

    async createUser() {
        if (this.userForm.invalid) return;

        this.isCreating.set(true);
        this.errorMessage.set('');

        try {
            const result = await this.http
                .post<{ email: string; temporaryPassword: string }>(
                    `${environment.apiUrl}/api/admin/users`,
                    this.userForm.value
                )
                .toPromise();

            this.createdUser.set(result ?? null);
        } catch (err: any) {
            this.errorMessage.set(err.error?.message || 'Failed to create user');
        } finally {
            this.isCreating.set(false);
        }
    }
}
