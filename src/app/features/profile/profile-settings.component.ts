import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-profile-settings',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="p-6 max-w-2xl">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Profile Settings</h1>
        <p class="text-slate-500">Manage your account</p>
      </header>

      @if (successMessage()) {
        <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          {{ successMessage() }}
        </div>
      }

      @if (errorMessage()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {{ errorMessage() }}
        </div>
      }

      <!-- Profile Info -->
      <div class="card mb-6">
        <div class="card-header">
          <h2 class="font-bold">Personal Information</h2>
        </div>
        <div class="card-body">
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="space-y-4">
            <div class="grid md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                <input type="text" formControlName="firstName" class="input-field">
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                <input type="text" formControlName="lastName" class="input-field">
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" formControlName="email" class="input-field" readonly>
              <p class="text-xs text-slate-500 mt-1">Contact support to change your email</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Preferred Language</label>
              <select formControlName="languageId" class="input-field">
                <option [value]="1">English</option>
                <option [value]="2">Spanish</option>
              </select>
            </div>
            <button type="submit" [disabled]="isSaving()" class="btn-primary">
              @if (isSaving()) {
                Saving...
              } @else {
                Save Changes
              }
            </button>
          </form>
        </div>
      </div>

      <!-- Change Password -->
      <div class="card">
        <div class="card-header">
          <h2 class="font-bold">Change Password</h2>
        </div>
        <div class="card-body">
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
              <input type="password" formControlName="currentPassword" class="input-field">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">New Password</label>
              <input type="password" formControlName="newPassword" class="input-field">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
              <input type="password" formControlName="confirmPassword" class="input-field">
            </div>
            <button type="submit" [disabled]="isChangingPassword()" class="btn-primary">
              @if (isChangingPassword()) {
                Updating...
              } @else {
                Update Password
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .input-field {
      width: 100%;
      padding: 0.5rem 1rem;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
    }
    .input-field:focus {
      outline: none;
      ring: 2px;
      ring-color: #6366f1;
      border-color: #6366f1;
    }
    .input-field[readonly] {
      background-color: #f1f5f9;
    }
  `]
})
export class ProfileSettingsComponent implements OnInit {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);

    isSaving = signal(false);
    isChangingPassword = signal(false);
    successMessage = signal('');
    errorMessage = signal('');

    profileForm: FormGroup = this.fb.group({
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        email: [''],
        languageId: [1]
    });

    passwordForm: FormGroup = this.fb.group({
        currentPassword: ['', Validators.required],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required]
    });

    ngOnInit() {
        const user = this.authService.user();
        if (user) {
            this.profileForm.patchValue({
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                languageId: user.preferredLanguageId || 1
            });
        }
    }

    async saveProfile() {
        if (this.profileForm.invalid) return;

        this.isSaving.set(true);
        this.clearMessages();

        try {
            // TODO: Call API to update profile
            await new Promise(resolve => setTimeout(resolve, 500));
            this.successMessage.set('Profile updated successfully');
        } catch (err) {
            this.errorMessage.set('Failed to update profile');
        } finally {
            this.isSaving.set(false);
        }
    }

    async changePassword() {
        if (this.passwordForm.invalid) return;

        const { newPassword, confirmPassword } = this.passwordForm.value;
        if (newPassword !== confirmPassword) {
            this.errorMessage.set('Passwords do not match');
            return;
        }

        this.isChangingPassword.set(true);
        this.clearMessages();

        try {
            // TODO: Call API to change password
            await new Promise(resolve => setTimeout(resolve, 500));
            this.successMessage.set('Password changed successfully');
            this.passwordForm.reset();
        } catch (err) {
            this.errorMessage.set('Failed to change password');
        } finally {
            this.isChangingPassword.set(false);
        }
    }

    private clearMessages() {
        this.successMessage.set('');
        this.errorMessage.set('');
    }
}
