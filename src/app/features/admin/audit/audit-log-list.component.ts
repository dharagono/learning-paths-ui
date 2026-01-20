import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AuditLog } from '../../../core/services/admin.service';

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <header class="mb-6">
        <h1 class="text-2xl font-bold text-slate-800">Audit Logs</h1>
        <p class="text-slate-500">Track system activity and user actions</p>
      </header>

      <!-- Filters -->
      <div class="card p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Action</label>
            <select [(ngModel)]="filters.action" (change)="onFilterChange()" class="form-input">
              <option value="">All Actions</option>
              @for (action of actions(); track action) {
                <option [value]="action">{{ action }}</option>
              }
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Entity Type</label>
            <select [(ngModel)]="filters.entityType" (change)="onFilterChange()" class="form-input">
              <option value="">All Types</option>
              @for (type of entityTypes(); track type) {
                <option [value]="type">{{ type }}</option>
              }
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">From Date</label>
            <input type="date" [(ngModel)]="filters.fromDate" (change)="onFilterChange()" class="form-input">
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">To Date</label>
            <input type="date" [(ngModel)]="filters.toDate" (change)="onFilterChange()" class="form-input">
          </div>
        </div>
      </div>

      <!-- Log Table -->
      <div class="card overflow-hidden">
        @if (loading()) {
          <div class="p-12 text-center">
            <div class="spinner mx-auto mb-4"></div>
            <p class="text-slate-500">Loading logs...</p>
          </div>
        } @else if (logs().length === 0) {
          <div class="p-12 text-center text-slate-500">
            <p>No audit logs found</p>
          </div>
        } @else {
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="text-left p-4 font-medium text-slate-600">Timestamp</th>
                <th class="text-left p-4 font-medium text-slate-600">Action</th>
                <th class="text-left p-4 font-medium text-slate-600">Entity</th>
                <th class="text-left p-4 font-medium text-slate-600">User</th>
                <th class="text-left p-4 font-medium text-slate-600">Details</th>
              </tr>
            </thead>
            <tbody>
              @for (log of logs(); track log.id) {
                <tr class="border-b border-slate-100 hover:bg-slate-50">
                  <td class="p-4">
                    <span class="text-sm text-slate-600">{{ formatDate(log.createdAt) }}</span>
                  </td>
                  <td class="p-4">
                    <span class="badge" [class]="getActionClass(log.action)">{{ log.action }}</span>
                  </td>
                  <td class="p-4">
                    <div class="text-sm">
                      <span class="font-medium text-slate-800">{{ log.entityType || 'N/A' }}</span>
                      @if (log.entityId) {
                        <span class="text-slate-400 ml-1">{{ log.entityId | slice:0:8 }}...</span>
                      }
                    </div>
                  </td>
                  <td class="p-4">
                    <span class="text-sm text-slate-600">{{ log.userId.slice(0, 8) || 'System' }}</span>
                  </td>
                  <td class="p-4">
                    @if (log.details) {
                      <button (click)="showDetails(log)" class="text-indigo-600 hover:text-indigo-800 text-sm">
                        View Details
                      </button>
                    } @else {
                      <span class="text-slate-400 text-sm">—</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>

          <!-- Pagination -->
          <div class="flex items-center justify-between p-4 border-t border-slate-200 bg-slate-50">
            <span class="text-sm text-slate-600">
              Showing {{ (page() - 1) * pageSize + 1 }} - {{ Math.min(page() * pageSize, totalCount()) }} 
              of {{ totalCount() }} logs
            </span>
            <div class="flex gap-2">
              <button 
                (click)="prevPage()" 
                [disabled]="page() <= 1"
                class="btn btn-secondary btn-sm">
                Previous
              </button>
              <button 
                (click)="nextPage()" 
                [disabled]="page() * pageSize >= totalCount()"
                class="btn btn-secondary btn-sm">
                Next
              </button>
            </div>
          </div>
        }
      </div>

      <!-- Details Modal -->
      @if (selectedLog()) {
        <div class="modal-overlay" (click)="selectedLog.set(null)">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-lg font-semibold">Log Details</h3>
              <button (click)="selectedLog.set(null)" class="text-slate-400 hover:text-slate-600">
                <span class="material-icons">close</span>
              </button>
            </div>
            <pre class="bg-slate-800 text-green-400 p-4 rounded-lg text-sm overflow-auto max-h-96">{{ formatJson(selectedLog()!.details) }}</pre>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .form-input { @apply w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500; }
    .badge { @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium; }
    .badge-create { @apply bg-green-100 text-green-800; }
    .badge-update { @apply bg-yellow-100 text-yellow-800; }
    .badge-delete { @apply bg-red-100 text-red-800; }
    .badge-login { @apply bg-blue-100 text-blue-800; }
    .badge-default { @apply bg-gray-100 text-gray-800; }
    .btn { @apply px-4 py-2 rounded-md font-medium transition-colors; }
    .btn-secondary { @apply bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed; }
    .btn-sm { @apply px-3 py-1.5 text-sm; }
    .modal-overlay { @apply fixed inset-0 bg-black/50 flex items-center justify-center z-50; }
    .modal-content { @apply bg-white rounded-xl shadow-xl max-w-2xl w-[90%] p-6; }
    .card { @apply bg-white rounded-lg shadow-sm border border-slate-200; }
    .spinner { @apply border-4 border-slate-200 border-t-primary-600 rounded-full w-8 h-8 animate-spin; }
  `]
})
export class AuditLogListComponent implements OnInit {
  private adminService = inject(AdminService);

  logs = signal<AuditLog[]>([]);
  loading = signal(true);
  page = signal(1);
  pageSize = 25;
  totalCount = signal(0);

  actions = signal<string[]>([]);
  entityTypes = signal<string[]>([]);
  selectedLog = signal<AuditLog | null>(null);

  filters = {
    action: '',
    entityType: '',
    fromDate: '',
    toDate: ''
  };

  Math = Math;

  ngOnInit(): void {
    this.loadFilters();
    this.loadLogs();
  }

  loadFilters(): void {
    this.adminService.getAuditActions().subscribe(actions => this.actions.set(actions));
    this.adminService.getAuditEntityTypes().subscribe(types => this.entityTypes.set(types));
  }

  loadLogs(): void {
    this.loading.set(true);
    this.adminService.getAuditLogs(
      this.page(),
      this.pageSize,
      this.filters.entityType || undefined,
      this.filters.action || undefined,
      this.filters.fromDate || undefined,
      this.filters.toDate || undefined
    ).subscribe({
      next: (result) => {
        this.logs.set(result.items);
        this.totalCount.set(result.totalCount);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.loading.set(false);
      }
    });
  }

  onFilterChange() {
    this.page.set(1);
    this.loadLogs();
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleString();
  }

  getActionClass(action: string): string {
    const lower = action.toLowerCase();
    if (lower.includes('create') || lower.includes('add')) return 'badge-create';
    if (lower.includes('update') || lower.includes('edit')) return 'badge-update';
    if (lower.includes('delete') || lower.includes('remove')) return 'badge-delete';
    if (lower.includes('login') || lower.includes('auth')) return 'badge-login';
    return 'badge-default';
  }

  showDetails(log: AuditLog): void {
    this.selectedLog.set(log);
  }

  formatJson(json: string | null): string {
    if (!json) return '';
    try {
      return JSON.stringify(JSON.parse(json), null, 2);
    } catch {
      return json;
    }
  }

  prevPage(): void {
    if (this.page() > 1) {
      this.page.update(p => p - 1);
      this.loadLogs();
    }
  }

  nextPage(): void {
    if (this.page() * this.pageSize < this.totalCount()) {
      this.page.update(p => p + 1);
      this.loadLogs();
    }
  }
}
