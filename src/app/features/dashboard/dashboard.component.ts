import { Component, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StudentProgressService } from '../progress/services/student-progress.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-6">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">Welcome, {{ userName() }}!</h1>
        <p class="text-slate-500">{{ greeting() }}</p>
      </header>

      <!-- Student Dashboard -->
      @if (isStudent()) {
        <div class="grid md:grid-cols-3 gap-6 mb-8">
          <div class="card p-6">
            <div class="text-4xl font-bold text-primary-600 mb-2">{{ enrolledCount() }}</div>
            <div class="text-sm text-slate-500">Enrolled Courses</div>
          </div>
          <div class="card p-6">
            <div class="text-4xl font-bold text-green-600 mb-2">{{ completedCount() }}</div>
            <div class="text-sm text-slate-500">Completed</div>
          </div>
          <div class="card p-6">
            <div class="text-4xl font-bold text-amber-600 mb-2">{{ certificatesCount() }}</div>
            <div class="text-sm text-slate-500">Certificates Earned</div>
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-6">
          <div class="card">
            <div class="card-header">
              <h2 class="font-bold">Continue Learning</h2>
            </div>
            <div class="p-4">
              @if (enrolledCourses().length === 0) {
                <p class="text-slate-500 text-sm">No courses in progress. <a routerLink="/courses" class="text-primary-600 hover:underline">Browse courses</a></p>
              } @else {
                @for (course of enrolledCourses().slice(0, 3); track course.courseId) {
                  <a [routerLink]="['/courses', course.courseId]" class="block p-3 hover:bg-slate-50 rounded-lg transition-colors">
                    <div class="font-medium text-slate-800">{{ course.courseTitle }}</div>
                    <div class="mt-1 flex items-center gap-2">
                      <div class="flex-1 progress-bar h-1.5">
                        <div class="progress-bar-fill" [style.width.%]="course.overallProgress"></div>
                      </div>
                      <span class="text-xs text-slate-500">{{ course.overallProgress }}%</span>
                    </div>
                  </a>
                }
              }
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h2 class="font-bold">Quick Actions</h2>
            </div>
            <div class="p-4 space-y-2">
              <a routerLink="/courses" class="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                <div class="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                  </svg>
                </div>
                <div>
                  <div class="font-medium text-slate-800">Browse Courses</div>
                  <div class="text-sm text-slate-500">Find new courses to take</div>
                </div>
              </a>
              <a routerLink="/my-progress" class="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                  </svg>
                </div>
                <div>
                  <div class="font-medium text-slate-800">View Progress</div>
                  <div class="text-sm text-slate-500">Track your learning journey</div>
                </div>
              </a>
            </div>
          </div>
        </div>
      }

      <!-- Instructor Dashboard -->
      @if (isInstructor() && !isAdmin()) {
        <div class="grid md:grid-cols-2 gap-6">
          <a routerLink="/instructor/courses" class="card p-6 hover:bg-slate-50 transition-colors">
            <h3 class="font-bold text-lg mb-2">My Courses</h3>
            <p class="text-slate-500">Manage your created courses</p>
          </a>
          <a routerLink="/instructor/courses/new" class="card p-6 hover:bg-slate-50 transition-colors">
            <h3 class="font-bold text-lg mb-2">Create Course</h3>
            <p class="text-slate-500">Build a new learning experience</p>
          </a>
          <a routerLink="/instructor/students" class="card p-6 hover:bg-slate-50 transition-colors">
            <h3 class="font-bold text-lg mb-2">Student Progress</h3>
            <p class="text-slate-500">Track your students</p>
          </a>
          <a routerLink="/instructor/exam-results" class="card p-6 hover:bg-slate-50 transition-colors">
            <h3 class="font-bold text-lg mb-2">Exam Results</h3>
            <p class="text-slate-500">View exam attempts</p>
          </a>
        </div>
      }

      <!-- Admin Dashboard -->
      @if (isAdmin()) {
        <div class="grid md:grid-cols-3 gap-6">
          <a routerLink="/admin/users" class="card p-6 hover:bg-slate-50 transition-colors">
            <h3 class="font-bold text-lg mb-2">User Management</h3>
            <p class="text-slate-500">Manage all users</p>
          </a>
          <a routerLink="/admin/courses" class="card p-6 hover:bg-slate-50 transition-colors">
            <h3 class="font-bold text-lg mb-2">All Courses</h3>
            <p class="text-slate-500">Manage courses</p>
          </a>
          <a routerLink="/admin/settings" class="card p-6 hover:bg-slate-50 transition-colors">
            <h3 class="font-bold text-lg mb-2">System Settings</h3>
            <p class="text-slate-500">Configure the platform</p>
          </a>
        </div>
      }
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private progressService = inject(StudentProgressService);

  userName = computed(() => this.authService.user()?.firstName ?? 'User');
  userRoles = computed(() => this.authService.user()?.roles ?? []);

  isStudent = computed(() => this.userRoles().includes('Student') || this.userRoles().length === 0);
  isInstructor = computed(() => this.userRoles().includes('Instructor'));
  isAdmin = computed(() => this.userRoles().includes('Admin'));

  enrolledCourses = this.progressService.enrolledCourses;
  enrolledCount = computed(() => this.enrolledCourses().length);
  completedCount = computed(() => this.enrolledCourses().filter(c => c.overallProgress >= 100).length);
  certificatesCount = computed(() => 0); // TODO: fetch from certificates service

  greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning! Ready to learn?';
    if (hour < 17) return 'Good afternoon! Keep up the great work!';
    return 'Good evening! Time for some learning?';
  });

  ngOnInit() {
    if (this.isStudent()) {
      this.progressService.loadEnrollments();
    }
  }
}
