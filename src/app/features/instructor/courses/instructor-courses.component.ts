import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

const environment = { apiUrl: 'http://localhost:5000' };

interface InstructorCourse {
    id: string;
    title: string;
    slug: string;
    isPublished: boolean;
    enrollmentCount: number;
    createdAt: string;
}

@Component({
    selector: 'app-instructor-courses',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="p-6">
      <header class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">My Courses</h1>
          <p class="text-slate-500">Manage your created courses</p>
        </div>
        <a routerLink="/instructor/courses/new" class="btn-primary">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
          </svg>
          Create Course
        </a>
      </header>

      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      } @else if (courses().length === 0) {
        <div class="card p-8 text-center">
          <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
          </div>
          <h3 class="font-bold text-lg mb-2">No courses yet</h3>
          <p class="text-slate-500 mb-4">Create your first course to start teaching</p>
          <a routerLink="/instructor/courses/new" class="btn-primary">Create Course</a>
        </div>
      } @else {
        <div class="card">
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Course</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Status</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Students</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Created</th>
                <th class="text-right px-4 py-3 text-sm font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (course of courses(); track course.id) {
                <tr class="hover:bg-slate-50">
                  <td class="px-4 py-3">
                    <div class="font-medium text-slate-800">{{ course.title }}</div>
                    <div class="text-sm text-slate-500">{{ course.slug }}</div>
                  </td>
                  <td class="px-4 py-3">
                    @if (course.isPublished) {
                      <span class="badge-success">Published</span>
                    } @else {
                      <span class="badge-warning">Draft</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-slate-600">{{ course.enrollmentCount }}</td>
                  <td class="px-4 py-3 text-sm text-slate-500">{{ formatDate(course.createdAt) }}</td>
                  <td class="px-4 py-3 text-right">
                    <a [routerLink]="['/instructor/courses', course.id, 'edit']" 
                       class="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Edit
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
    styles: [`
    .badge-success { @apply bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium; }
    .badge-warning { @apply bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-medium; }
  `]
})
export class InstructorCoursesComponent implements OnInit {
    private http = inject(HttpClient);

    isLoading = signal(false);
    courses = signal<InstructorCourse[]>([]);

    ngOnInit() {
        this.loadCourses();
    }

    async loadCourses() {
        this.isLoading.set(true);
        try {
            const courses = await this.http
                .get<InstructorCourse[]>(`${environment.apiUrl}/api/instructor/courses`)
                .toPromise();
            this.courses.set(courses ?? []);
        } catch (err) {
            console.error('Failed to load courses', err);
        } finally {
            this.isLoading.set(false);
        }
    }

    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }
}
