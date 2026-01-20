import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-system-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <header class="mb-6">
        <h1 class="text-2xl font-bold text-slate-800">System Settings</h1>
        <p class="text-slate-500">Configure global application settings</p>
      </header>

      <div class="flex flex-col md:flex-row gap-6">
        <!-- Sidebar Navigation -->
        <nav class="w-full md:w-64 space-y-1">
          <button 
            *ngFor="let tab of tabs" 
            (click)="activeTab.set(tab.id)"
            [class.bg-blue-50]="activeTab() === tab.id"
            [class.text-blue-700]="activeTab() === tab.id"
            class="w-full text-left px-4 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2">
            <span class="material-icons text-sm">{{ tab.icon }}</span>
            {{ tab.label }}
          </button>
        </nav>

        <!-- Settings Content -->
        <div class="flex-1 card p-6">
          <!-- General Settings -->
          <div *ngIf="activeTab() === 'general'" class="space-y-6">
            <h2 class="text-xl font-semibold mb-4">General Settings</h2>
            
            <div class="grid grid-cols-1 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Site Name</label>
                <input type="text" [(ngModel)]="settings.general.siteName" class="form-input">
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Support Email</label>
                <input type="email" [(ngModel)]="settings.general.supportEmail" class="form-input">
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Default Language</label>
                <select [(ngModel)]="settings.general.language" class="form-input">
                  <option value="en">English (US)</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Security Settings -->
          <div *ngIf="activeTab() === 'security'" class="space-y-6">
            <h2 class="text-xl font-semibold mb-4">Security</h2>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Session Timeout (minutes)</label>
                <input type="number" [(ngModel)]="settings.security.sessionTimeout" class="form-input w-32">
              </div>
              
              <div class="flex items-center gap-3">
                <input type="checkbox" id="mfa" [(ngModel)]="settings.security.requireMfa" class="w-4 h-4 text-primary-600 rounded">
                <label for="mfa" class="text-sm font-medium text-slate-700">Require MFA for Admins</label>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">Password Policy</label>
                <select [(ngModel)]="settings.security.passwordPolicy" class="form-input">
                  <option value="standard">Standard (8+ chars)</option>
                  <option value="strong">Strong (12+ chars, special chars)</option>
                  <option value="paranoid">Paranoid (16+ chars, rotation)</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Notification Settings -->
          <div *ngIf="activeTab() === 'notifications'" class="space-y-6">
            <h2 class="text-xl font-semibold mb-4">Notifications</h2>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">SMTP Host</label>
                <input type="text" [(ngModel)]="settings.smtp.host" class="form-input" placeholder="smtp.example.com">
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                   <label class="block text-sm font-medium text-slate-700 mb-1">Port</label>
                   <input type="number" [(ngModel)]="settings.smtp.port" class="form-input">
                </div>
                <div>
                   <label class="block text-sm font-medium text-slate-700 mb-1">Encryption</label>
                   <select [(ngModel)]="settings.smtp.encryption" class="form-input">
                     <option value="none">None</option>
                     <option value="ssl">SSL/TLS</option>
                     <option value="starttls">STARTTLS</option>
                   </select>
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="mt-8 pt-4 border-t border-slate-100 flex justify-end">
            <button (click)="save()" [disabled]="saving()" class="btn btn-primary min-w-[120px]">
              <span *ngIf="saving()" class="material-icons text-sm animate-spin mr-2">refresh</span>
              {{ saving() ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .form-input { @apply w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500; }
    .btn { @apply px-4 py-2 rounded-md font-medium transition-colors; }
    .btn-primary { @apply bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-70; }
    .card { @apply bg-white rounded-lg shadow-sm border border-slate-200; }
  `]
})
export class SystemSettingsComponent {
  activeTab = signal('general');
  saving = signal(false);

  tabs = [
    { id: 'general', label: 'General', icon: 'settings' },
    { id: 'security', label: 'Security', icon: 'security' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'branding', label: 'Branding', icon: 'palette' }
  ];

  settings = {
    general: {
      siteName: 'EmLearning LMS',
      supportEmail: 'support@emlearning.com',
      language: 'en'
    },
    security: {
      sessionTimeout: 30,
      requireMfa: false,
      passwordPolicy: 'standard'
    },
    smtp: {
      host: '',
      port: 587,
      encryption: 'starttls'
    }
  };

  save() {
    this.saving.set(true);
    // Simulate API call
    setTimeout(() => {
      this.saving.set(false);
      // In a real app, use a ToastService here
      console.log('Settings saved', this.settings);
      alert('Settings saved successfully (Mock)');
    }, 1000);
  }
}
