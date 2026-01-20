import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-user-detail',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="p-6">
      <a routerLink="/admin/users" class="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">← Back to Users</a>
      <h1 class="text-2xl font-bold text-slate-800 mb-8">User Details</h1>
      <div class="card p-6 text-center text-slate-500">
        <p>User detail editing coming soon...</p>
      </div>
    </div>
  `
})
export class UserDetailComponent { }
