import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

const environment = { apiUrl: 'http://localhost:5000' };

interface AdminCourse {
    id: string;
    title: string;
    instructorName: string;
    isPublished: boolean;
    enrollmentCount: number;
    createdAt: string;
}

@Component({
    selector: 'app-admin-course-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="p-6">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800">All Courses</h1>
        <p class="text-slate-500">Manage all courses in the system</p>
      </header>

      @if (isLoading()) {
        <div class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      } @else {
        <div class="card">
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Course</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Instructor</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Status</th>
                <th class="text-left px-4 py-3 text-sm font-medium text-slate-600">Students</th>
                <th class="text-right px-4 py-3 text-sm font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (course of courses(); track course.id) {
                <tr class="hover:bg-slate-50">
                  <td class="px-4 py-3 font-medium text-slate-800">{{ course.title }}</td>
                  <td class="px-4 py-3 text-slate-600">{{ course.instructorName }}</td>
                  <td class="px-4 py-3">
                    @if (course.isPublished) {
                      <span class="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">Published</span>
                    } @else {
                      <span class="bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-medium">Draft</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-slate-600">{{ course.enrollmentCount }}</td>
                  <td class="px-4 py-3 text-right">
                    @if (!course.isPublished) {
                      <button (click)="publishCourse(course.id)" class="text-green-600 hover:text-green-700 text-sm font-medium mr-3">Publish</button>
                    } @else {
                      <button (click)="unpublishCourse(course.id)" class="text-amber-600 hover:text-amber-700 text-sm font-medium mr-3">Unpublish</button>
                    }
                    <a [routerLink]="['/courses', course.id]" class="text-primary-600 hover:text-primary-700 text-sm font-medium">View</a>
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
export class AdminCourseListComponent implements OnInit {
    private http = inject(HttpClient);

    isLoading = signal(false);
    courses = signal<AdminCourse[]>([]);

    ngOnInit() { this.loadCourses(); }

    async loadCourses() {
        this.isLoading.set(true);
        try {
            const data = await this.http.get<AdminCourse[]>(`${environment.apiUrl}/api/admin/courses`).toPromise();
            this.courses.set(data ?? []);
        } finally { this.isLoading.set(false); }
    }

    async publishCourse(id: string) {
        await this.http.post(`${environment.apiUrl}/api/admin/courses/${id}/publish`, {}).toPromise();
        this.loadCourses();
    }

    async unpublishCourse(id: string) {
        await this.http.post(`${environment.apiUrl}/api/admin/courses/${id}/unpublish`, {}).toPromise();
        this.loadCourses();
    }
}
