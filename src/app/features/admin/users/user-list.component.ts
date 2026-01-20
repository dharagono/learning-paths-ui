import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

const environment = { apiUrl: 'http://localhost:5000' };

interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    roles: string[];
    isActive: boolean;
    createdAt: string;
    lastLoginAt: string | null;
}

@Component({
    selector: 'app-user-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="p-6">
      <header class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">User Management</h1>
          <p class="text-slate-500">Manage all system users</p>
        </div>
        <a routerLink="/admin/users/create" class="btn-primary">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
          </svg>
          Create User
        </a>
      </header>

      <!-- Filters -->
      <div class="card mb-6">
        <div class="p-4 flex gap-4">
          <input type="text" placeholder="Search by name or email..." 
                 class="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm">
          <select class="px-3 py-2 border border-slate-200 rounded-lg text-sm">
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Instructor">Instructor</option>
            <option value="Student">Student</option>
          </select>
          <select class="px-3 py-2 border border-slate-200 rounded-lg text-sm">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      } @else {
        <div class="card">
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">User</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Roles</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Status</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Created</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Last Login</th>
                <th class="text-right px-4 py-3 text-sm font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (user of users(); track user.id) {
                <tr class="hover:bg-slate-50">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm">
                        {{ user.firstName[0] }}{{ user.lastName[0] }}
                      </div>
                      <div>
                        <div class="font-medium text-slate-800">{{ user.firstName }} {{ user.lastName }}</div>
                        <div class="text-sm text-slate-500">{{ user.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    @for (role of user.roles; track role) {
                      <span class="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-medium mr-1">
                        {{ role }}
                      </span>
                    }
                  </td>
                  <td class="px-4 py-3">
                    @if (user.isActive) {
                      <span class="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">Active</span>
                    } @else {
                      <span class="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-medium">Inactive</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-sm text-slate-500">{{ formatDate(user.createdAt) }}</td>
                  <td class="px-4 py-3 text-sm text-slate-500">{{ user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Never' }}</td>
                  <td class="px-4 py-3 text-right">
                    <a [routerLink]="['/admin/users', user.id]" class="text-primary-600 hover:text-primary-700 text-sm font-medium mr-3">Edit</a>
                    @if (user.isActive) {
                      <button (click)="deactivateUser(user.id)" class="text-red-600 hover:text-red-700 text-sm font-medium">Deactivate</button>
                    } @else {
                      <button (click)="activateUser(user.id)" class="text-green-600 hover:text-green-700 text-sm font-medium">Activate</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class UserListComponent implements OnInit {
    private http = inject(HttpClient);

    isLoading = signal(false);
    users = signal<User[]>([]);

    ngOnInit() {
        this.loadUsers();
    }

    async loadUsers() {
        this.isLoading.set(true);
        try {
            const data = await this.http
                .get<User[]>(`${environment.apiUrl}/api/admin/users`)
                .toPromise();
            this.users.set(data ?? []);
        } catch (err) {
            console.error('Failed to load users', err);
        } finally {
            this.isLoading.set(false);
        }
    }

    async deactivateUser(userId: string) {
        try {
            await this.http.post(`${environment.apiUrl}/api/admin/users/${userId}/deactivate`, {}).toPromise();
            this.loadUsers();
        } catch (err) {
            console.error('Failed to deactivate user', err);
        }
    }

    async activateUser(userId: string) {
        try {
            await this.http.post(`${environment.apiUrl}/api/admin/users/${userId}/activate`, {}).toPromise();
            this.loadUsers();
        } catch (err) {
            console.error('Failed to activate user', err);
        }
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
    }
}
