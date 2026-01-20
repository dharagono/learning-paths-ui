import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminEnrollment } from '../../../core/services/admin.service';

@Component({
  selector: 'app-enrollment-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <header class="mb-6 flex justify-between items-center">
        <div>
           <h1 class="text-2xl font-bold text-slate-800">Enrollments</h1>
           <p class="text-slate-500">Manage student course enrollments</p>
        </div>
        <!-- Export button placeholder -->
      </header>

      <!-- Filters -->
      <div class="card p-4 mb-6">
        <div class="flex flex-col md:flex-row gap-4 items-end">
          <div class="flex-1">
            <label class="block text-sm font-medium text-slate-700 mb-1">Search</label>
            <input type="text" [(ngModel)]="filters.search" (keyup.enter)="onSearch()" 
                   class="form-input" placeholder="Search by user or course...">
          </div>
          <div class="w-full md:w-48">
            <label class="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select [(ngModel)]="filters.status" (change)="onSearch()" class="form-input">
              <option value="">All Statuses</option>
              <option value="0">Active</option>
              <option value="1">Completed</option>
              <option value="2">Dropped</option>
            </select>
          </div>
          <button (click)="onSearch()" class="btn btn-primary">Filter</button>
        </div>
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        @if (loading()) {
            <div class="p-12 text-center">
                <div class="spinner mx-auto mb-4"></div>
                <p class="text-slate-500">Loading enrollments...</p>
            </div>
        } @else if (enrollments().length === 0) {
            <div class="p-12 text-center text-slate-500">
                <p>No enrollments found matching your criteria</p>
            </div>
        } @else {
            <table class="w-full">
                <thead class="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th class="text-left p-4 font-medium text-slate-600">Student</th>
                        <th class="text-left p-4 font-medium text-slate-600">Course</th>
                        <th class="text-left p-4 font-medium text-slate-600">Date</th>
                        <th class="text-left p-4 font-medium text-slate-600">Status</th>
                        <th class="text-left p-4 font-medium text-slate-600">Progress</th>
                    </tr>
                </thead>
                <tbody>
                    @for (item of enrollments(); track item.id) {
                        <tr class="border-b border-slate-100 hover:bg-slate-50">
                            <td class="p-4">
                                <div class="font-medium text-slate-800">{{ item.userName }}</div>
                                <div class="text-xs text-slate-500">{{ item.userEmail }}</div>
                            </td>
                            <td class="p-4">
                                <div class="text-slate-800">{{ item.courseTitle }}</div>
                            </td>
                            <td class="p-4 text-sm text-slate-600">
                                {{ formatDate(item.enrolledAt) }}
                            </td>
                            <td class="p-4">
                                <span class="badge" [class]="getStatusClass(item.status)">
                                    {{ getStatusLabel(item.status) }}
                                </span>
                            </td>
                            <td class="p-4">
                                <div class="flex items-center gap-2">
                                    <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden w-24">
                                        <div class="h-full bg-blue-500" [style.width.%]="item.progressPercentage"></div>
                                    </div>
                                    <span class="text-xs text-slate-600">{{ item.progressPercentage }}%</span>
                                </div>
                            </td>
                        </tr>
                    }
                </tbody>
            </table>

            <!-- Pagination -->
            <div class="flex items-center justify-between p-4 border-t border-slate-200 bg-slate-50">
                <span class="text-sm text-slate-600">
                   Page {{ page() }} of {{ Math.ceil(totalCount() / pageSize) }} ({{ totalCount() }} total)
                </span>
                <div class="flex gap-2">
                    <button (click)="changePage(page() - 1)" [disabled]="page() <= 1" class="btn btn-secondary btn-sm">Previous</button>
                    <button (click)="changePage(page() + 1)" [disabled]="page() * pageSize >= totalCount()" class="btn btn-secondary btn-sm">Next</button>
                </div>
            </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .form-input { @apply w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500; }
    .btn { @apply px-4 py-2 rounded-md font-medium transition-colors; }
    .btn-primary { @apply bg-primary-600 text-white hover:bg-primary-700; }
    .btn-secondary { @apply bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50; }
    .btn-sm { @apply px-3 py-1.5 text-sm; }
    .card { @apply bg-white rounded-lg shadow-sm border border-slate-200; }
    .badge { @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium; }
    .status-active { @apply bg-blue-50 text-blue-700; }
    .status-completed { @apply bg-green-50 text-green-700; }
    .status-dropped { @apply bg-red-50 text-red-700; }
    .spinner { @apply border-4 border-slate-200 border-t-primary-600 rounded-full w-8 h-8 animate-spin; }
  `]
})
export class EnrollmentListComponent implements OnInit {
  private adminService = inject(AdminService);

  enrollments = signal<AdminEnrollment[]>([]);
  loading = signal(true);
  totalCount = signal(0);
  page = signal(1);
  pageSize = 20;

  filters = {
    search: '',
    status: '' // string for select binding
  };

  Math = Math;

  ngOnInit() {
    this.loadData();
  }

  onSearch() {
    this.page.set(1);
    this.loadData();
  }

  changePage(newPage: number) {
    this.page.set(newPage);
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    const statusVal = this.filters.status === '' ? undefined : parseInt(this.filters.status);

    this.adminService.getEnrollments(
      this.page(),
      this.pageSize,
      this.filters.search,
      undefined, // courseId
      statusVal
    ).subscribe({
      next: (res) => {
        this.enrollments.set(res.items);
        this.totalCount.set(res.totalCount);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  formatDate(date: string) {
    return new Date(date).toLocaleDateString();
  }

  getStatusLabel(status: number) {
    switch (status) {
      case 0: return 'Active';
      case 1: return 'Completed';
      case 2: return 'Dropped';
      default: return 'Unknown';
    }
  }

  getStatusClass(status: number) {
    switch (status) {
      case 0: return 'status-active';
      case 1: return 'status-completed';
      case 2: return 'status-dropped';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}
