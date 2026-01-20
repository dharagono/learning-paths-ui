import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

const environment = { apiUrl: 'http://localhost:5000' };

interface StudentProgressItem {
    userId: string;
    studentName: string;
    email: string;
    courseTitle: string;
    progressPercent: number;
    lastAccessedAt: string;
}

@Component({
    selector: 'app-student-progress-view',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="p-6">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Student Progress</h1>
        <p class="text-slate-500">Track your students' progress</p>
      </header>

      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      } @else {
        <div class="card">
          <div class="card-header flex justify-between items-center">
            <h2 class="font-bold">Enrolled Students</h2>
            <input type="text" placeholder="Search students..." 
                   class="px-3 py-1.5 border border-slate-200 rounded-lg text-sm w-64">
          </div>
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Student</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Course</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Progress</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Last Active</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (item of progress(); track item.userId + item.courseTitle) {
                <tr class="hover:bg-slate-50">
                  <td class="px-4 py-3">
                    <div class="font-medium text-slate-800">{{ item.studentName }}</div>
                    <div class="text-sm text-slate-500">{{ item.email }}</div>
                  </td>
                  <td class="px-4 py-3 text-slate-600">{{ item.courseTitle }}</td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <div class="flex-1 progress-bar h-2 max-w-24">
                        <div class="progress-bar-fill" [style.width.%]="item.progressPercent"></div>
                      </div>
                      <span class="text-sm font-medium">{{ item.progressPercent }}%</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-sm text-slate-500">{{ formatDate(item.lastAccessedAt) }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="px-4 py-8 text-center text-slate-500">
                    No students enrolled yet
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
export class StudentProgressViewComponent implements OnInit {
    private http = inject(HttpClient);

    isLoading = signal(false);
    progress = signal<StudentProgressItem[]>([]);

    ngOnInit() {
        this.loadProgress();
    }

    async loadProgress() {
        this.isLoading.set(true);
        try {
            const data = await this.http
                .get<StudentProgressItem[]>(`${environment.apiUrl}/api/instructor/students`)
                .toPromise();
            this.progress.set(data ?? []);
        } catch (err) {
            console.error('Failed to load progress', err);
        } finally {
            this.isLoading.set(false);
        }
    }

    formatDate(dateString: string): string {
        if (!dateString) return 'Never';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
    }
}
