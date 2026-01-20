import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StudentProgressService } from '../../progress/services/student-progress.service';

@Component({
  selector: 'app-my-progress',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-6">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">My Progress</h1>
        <p class="text-slate-500">Track your learning journey</p>
      </header>

      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p class="mt-4 text-slate-500">Loading your progress...</p>
        </div>
      } @else {
        <!-- Summary Cards -->
        <div class="grid md:grid-cols-4 gap-4 mb-8">
          <div class="card p-4">
            <div class="text-sm text-slate-500">Enrolled Courses</div>
            <div class="text-2xl font-bold text-primary-600">{{ enrolledCourses().length }}</div>
          </div>
          <div class="card p-4">
            <div class="text-sm text-slate-500">Completed</div>
            <div class="text-2xl font-bold text-green-600">{{ completedCourses() }}</div>
          </div>
          <div class="card p-4">
            <div class="text-sm text-slate-500">In Progress</div>
            <div class="text-2xl font-bold text-amber-600">{{ inProgressCourses() }}</div>
          </div>
          <div class="card p-4">
            <div class="text-sm text-slate-500">Total Time</div>
            <div class="text-2xl font-bold text-slate-700">{{ formatTime(totalTimeSpent()) }}</div>
          </div>
        </div>

        <!-- Course Progress List -->
        <div class="card">
          <div class="card-header">
            <h2 class="font-bold">My Courses</h2>
          </div>
          
          @if (enrolledCourses().length === 0) {
            <div class="p-8 text-center text-slate-500">
              <svg class="w-12 h-12 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
              <p class="font-medium mb-2">No courses yet</p>
              <p class="text-sm mb-4">Start learning by enrolling in a course</p>
              <a routerLink="/courses" class="btn-primary">Browse Courses</a>
            </div>
          } @else {
            <div class="divide-y divide-slate-100">
              @for (course of enrolledCourses(); track course.courseId) {
                <div class="p-4 hover:bg-slate-50 transition-colors">
                  <div class="flex items-center gap-4">
                    <div class="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center shrink-0">
                      <svg class="w-8 h-8 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                      </svg>
                    </div>
                    <div class="flex-1 min-w-0">
                      <h3 class="font-medium text-slate-800 truncate">{{ course.courseTitle }}</h3>
                      <p class="text-sm text-slate-500">Enrolled {{ formatDate(course.enrolledAt) }}</p>
                      <div class="mt-2 flex items-center gap-3">
                        <div class="flex-1 progress-bar h-2">
                          <div class="progress-bar-fill" [style.width.%]="course.overallProgress"></div>
                        </div>
                        <span class="text-sm font-medium text-slate-700">{{ course.overallProgress }}%</span>
                      </div>
                    </div>
                    <a [routerLink]="['/courses', course.courseId]" class="btn-secondary text-sm">
                      Continue
                    </a>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `
})
export class MyProgressComponent implements OnInit {
  private progressService = inject(StudentProgressService);

  isLoading = this.progressService.isLoading;
  enrolledCourses = this.progressService.enrolledCourses;

  completedCourses = computed(() =>
    this.enrolledCourses().filter(c => c.overallProgress >= 100).length
  );

  inProgressCourses = computed(() =>
    this.enrolledCourses().filter(c => c.overallProgress > 0 && c.overallProgress < 100).length
  );

  // Time spent is calculated from modules/lessons, not stored at course level
  totalTimeSpent = computed(() => {
    return this.enrolledCourses().reduce((sum, c) => {
      if (!c.modules) return sum;
      return sum + c.modules.reduce((mSum, m) => {
        return mSum + m.lessons.reduce((lSum, l) => lSum + (l.timeSpentSeconds || 0), 0);
      }, 0);
    }, 0);
  });

  ngOnInit() {
    this.progressService.loadEnrollments();
  }

  formatTime(seconds: number): string {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  }

  formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
}
