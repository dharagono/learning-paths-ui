import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CourseService, Course } from '../services/course.service';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50">
      <header class="bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-6 py-4">
          <a routerLink="/dashboard" class="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">← Back to Dashboard</a>
          <h1 class="text-2xl font-bold">Available Courses</h1>
        </div>
      </header>

      <div class="max-w-7xl mx-auto px-6 py-8">
        @if (isLoading()) {
          <div class="text-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p class="mt-4 text-slate-500">Loading courses...</p>
          </div>
        } @else if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            {{ error() }}
          </div>
        } @else {
          <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (course of courses(); track course.id) {
              <a [routerLink]="['/courses', course.id]" class="card hover:shadow-lg transition-all cursor-pointer group">
                <div class="h-40 bg-slate-200 rounded-t-xl overflow-hidden relative">
                  @if (course.thumbnailUrl) {
                    <img [src]="course.thumbnailUrl" [alt]="course.title" class="w-full h-full object-cover">
                  } @else {
                    <div class="w-full h-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                      <svg class="w-16 h-16 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                      </svg>
                    </div>
                  }
                </div>
                <div class="card-body">
                  <span class="badge-primary mb-2">{{ getDifficultyLabel(course.difficultyLevel) }}</span>
                  <h3 class="font-bold text-lg mb-2 group-hover:text-primary-600 transition-colors">
                    {{ course.title }}
                  </h3>
                  <p class="text-slate-500 text-sm mb-4 line-clamp-2">{{ course.shortDescription }}</p>
                  
                  <div class="flex justify-between items-center text-sm text-slate-500">
                    <span>{{ course.moduleCount }} modules</span>
                    <span>{{ course.durationMinutes }} min</span>
                  </div>
                </div>
              </a>
            } @empty {
              <div class="col-span-full text-center py-12 text-slate-500">
                <p>No courses available yet.</p>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class CourseListComponent implements OnInit {
  private courseService = inject(CourseService);

  courses = this.courseService.courses;
  isLoading = this.courseService.isLoading;
  error = this.courseService.error;

  ngOnInit() {
    this.courseService.loadCourses();
  }

  getDifficultyLabel(level: number): string {
    switch (level) {
      case 1: return 'Beginner';
      case 2: return 'Intermediate';
      case 3: return 'Advanced';
      default: return 'All Levels';
    }
  }
}
