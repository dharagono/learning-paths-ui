import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="min-h-screen bg-slate-50">
      <header class="bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-6 py-4">
          <h1 class="text-2xl font-bold">Admin Dashboard</h1>
        </div>
      </header>
      <div class="max-w-7xl mx-auto px-6 py-8">
        <p class="text-slate-600">Admin dashboard - implementation pending</p>
        <a routerLink="/dashboard" class="btn-secondary mt-4 inline-block">Back to User Dashboard</a>
      </div>
    </div>
  `
})
export class AdminDashboardComponent { }
