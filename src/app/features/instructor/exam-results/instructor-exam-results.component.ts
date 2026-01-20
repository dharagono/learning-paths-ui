import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

const environment = { apiUrl: 'http://localhost:5000' };

interface ExamAttemptItem {
    attemptId: string;
    studentName: string;
    email: string;
    examTitle: string;
    courseTitle: string;
    score: number;
    passed: boolean;
    attemptNumber: number;
    completedAt: string;
}

@Component({
    selector: 'app-instructor-exam-results',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="p-6">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Exam Results</h1>
        <p class="text-slate-500">View student exam attempts and scores</p>
      </header>

      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      } @else {
        <div class="card">
          <div class="card-header">
            <h2 class="font-bold">Recent Attempts</h2>
          </div>
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Student</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Exam</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Attempt</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Score</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Result</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Date</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (item of attempts(); track item.attemptId) {
                <tr class="hover:bg-slate-50">
                  <td class="px-4 py-3">
                    <div class="font-medium text-slate-800">{{ item.studentName }}</div>
                    <div class="text-sm text-slate-500">{{ item.email }}</div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="text-slate-800">{{ item.examTitle }}</div>
                    <div class="text-sm text-slate-500">{{ item.courseTitle }}</div>
                  </td>
                  <td class="px-4 py-3 text-slate-600">#{{ item.attemptNumber }}</td>
                  <td class="px-4 py-3 font-bold" [class.text-green-600]="item.passed" [class.text-red-600]="!item.passed">
                    {{ item.score | number:'1.0-0' }}%
                  </td>
                  <td class="px-4 py-3">
                    @if (item.passed) {
                      <span class="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">Passed</span>
                    } @else {
                      <span class="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-medium">Failed</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-sm text-slate-500">{{ formatDate(item.completedAt) }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="px-4 py-8 text-center text-slate-500">
                    No exam attempts yet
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
export class InstructorExamResultsComponent implements OnInit {
    private http = inject(HttpClient);

    isLoading = signal(false);
    attempts = signal<ExamAttemptItem[]>([]);

    ngOnInit() {
        this.loadAttempts();
    }

    async loadAttempts() {
        this.isLoading.set(true);
        try {
            const data = await this.http
                .get<ExamAttemptItem[]>(`${environment.apiUrl}/api/instructor/exam-results`)
                .toPromise();
            this.attempts.set(data ?? []);
        } catch (err) {
            console.error('Failed to load attempts', err);
        } finally {
            this.isLoading.set(false);
        }
    }

    formatDate(dateString: string): string {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
    }
}
