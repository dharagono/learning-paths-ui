import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminCertificate } from '../../../core/services/admin.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-certificate-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <header class="mb-6">
        <h1 class="text-2xl font-bold text-slate-800">Certificates</h1>
        <p class="text-slate-500">View and manage issued certificates</p>
      </header>

      <!-- Filters -->
      <div class="card p-4 mb-6">
        <div class="flex gap-4">
          <div class="flex-1">
            <input type="text" [(ngModel)]="search" (keyup.enter)="onSearch()" 
                   class="form-input" placeholder="Search by student, course, or certificate number...">
          </div>
          <button (click)="onSearch()" class="btn btn-primary">Search</button>
        </div>
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        @if (loading()) {
            <div class="p-12 text-center">
                <div class="spinner mx-auto mb-4"></div>
                <p class="text-slate-500">Loading certificates...</p>
            </div>
        } @else if (certificates().length === 0) {
            <div class="p-12 text-center text-slate-500">
                <p>No certificates found</p>
            </div>
        } @else {
            <table class="w-full">
                <thead class="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th class="text-left p-4 font-medium text-slate-600">Certificate #</th>
                        <th class="text-left p-4 font-medium text-slate-600">Course</th>
                        <th class="text-left p-4 font-medium text-slate-600">Issued Date</th>
                        <th class="text-right p-4 font-medium text-slate-600">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @for (item of certificates(); track item.id) {
                        <tr class="border-b border-slate-100 hover:bg-slate-50">
                            <td class="p-4 font-mono text-sm font-medium text-slate-700">
                                {{ item.certificateNumber }}
                            </td>
                            <td class="p-4">
                                <div class="font-medium text-slate-800">{{ item.courseTitle }}</div>
                            </td>
                            <td class="p-4 text-sm text-slate-600">
                                {{ formatDate(item.issuedAt) }}
                            </td>
                            <td class="p-4 text-right">
                                <a [href]="getDownloadUrl(item.id)" target="_blank" class="btn btn-secondary btn-sm inline-flex items-center gap-1">
                                    <span class="material-icons text-sm">download</span> Download
                                </a>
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
    .spinner { @apply border-4 border-slate-200 border-t-primary-600 rounded-full w-8 h-8 animate-spin; }
  `]
})
export class CertificateListComponent implements OnInit {
  private adminService = inject(AdminService);

  certificates = signal<AdminCertificate[]>([]);
  loading = signal(true);
  totalCount = signal(0);
  page = signal(1);
  pageSize = 20;
  search = '';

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
    this.adminService.getCertificates(this.page(), this.pageSize, this.search).subscribe({
      next: (res) => {
        this.certificates.set(res.items);
        this.totalCount.set(res.totalCount);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  formatDate(date: string) {
    return new Date(date).toLocaleDateString();
  }

  getDownloadUrl(id: string) {
    return `${environment.apiUrl}/api/certificates/${id}/download`;
  }
}
