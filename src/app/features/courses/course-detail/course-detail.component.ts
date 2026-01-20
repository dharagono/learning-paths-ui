import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { CourseService } from '../services/course.service';
import { StudentProgressService } from '../../progress/services/student-progress.service';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50">
      @if (isLoading()) {
        <div class="flex items-center justify-center min-h-screen">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      } @else if (course(); as c) {
        <header class="relative bg-slate-900 text-white overflow-hidden">
          @if (c.thumbnailUrl) {
            <div class="absolute inset-0 z-0">
              <img [src]="c.thumbnailUrl" class="w-full h-full object-cover opacity-40 blur-sm">
              <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-slate-900/40"></div>
            </div>
          } @else {
            <div class="absolute inset-0 z-0 bg-gradient-to-r from-primary-600 to-primary-500"></div>
          }
          <div class="relative z-10 max-w-7xl mx-auto px-6 py-8">
            <a routerLink="/courses" class="text-white/80 hover:text-white text-sm mb-2 inline-block">← Back to Courses</a>
            <h1 class="text-3xl font-bold">{{ c.title }}</h1>
            <p class="text-white/80 mt-2 max-w-2xl">{{ c.description }}</p>
            <div class="flex gap-4 mt-4 text-sm">
              <span class="flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ c.durationMinutes }} minutes
              </span>
              <span class="flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                </svg>
                {{ c.modules.length }} modules
              </span>
              @if (isCourseComplete()) {
                <span class="flex items-center gap-1 bg-green-500/20 px-3 py-1 rounded-full">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                  </svg>
                  Course Completed!
                </span>
              }
            </div>
          </div>
        </header>

        <div class="max-w-7xl mx-auto px-6 py-8">
          <div class="grid lg:grid-cols-3 gap-8">
            <!-- Course Content -->
            <div class="lg:col-span-2">
              <div class="card">
                <div class="card-header">
                  <h2 class="font-bold">Course Modules</h2>
                </div>
                <div class="divide-y divide-slate-100">
                  @for (module of c.modules; track module.id; let i = $index) {
                    <div class="p-4">
                      <div class="flex items-start gap-4">
                        <div 
                          class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                          [class.bg-green-100]="isModuleComplete(module.id)"
                          [class.text-green-700]="isModuleComplete(module.id)"
                          [class.bg-primary-100]="!isModuleComplete(module.id)"
                          [class.text-primary-700]="!isModuleComplete(module.id)">
                          @if (isModuleComplete(module.id)) {
                            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                            </svg>
                          } @else {
                            {{ i + 1 }}
                          }
                        </div>
                        <div class="flex-1">
                          <div class="flex items-center gap-2">
                            <h3 class="font-medium">{{ module.title }}</h3>
                            @if (isModuleComplete(module.id)) {
                              <span class="badge-success text-xs">Completed</span>
                            }
                          </div>
                          @if (module.description) {
                            <p class="text-sm text-slate-500 mt-1">{{ module.description }}</p>
                          }
                          <div class="mt-3 space-y-2">
                            @for (lesson of module.lessons; track lesson.id) {
                              <a [routerLink]="['/courses', courseId, 'lessons', lesson.id]" 
                                 class="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors group">
                                @if (isLessonCompleted(lesson.id)) {
                                  <svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                                  </svg>
                                } @else {
                                  <svg class="w-5 h-5 text-slate-400 group-hover:text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                  </svg>
                                }
                                <span class="text-sm group-hover:text-slate-900" [class.text-green-700]="isLessonCompleted(lesson.id)" [class.text-slate-600]="!isLessonCompleted(lesson.id)">{{ lesson.title }}</span>
                                @if (isLessonCompleted(lesson.id)) {
                                  <span class="text-xs text-green-600 ml-auto">✓ Done</span>
                                } @else {
                                  <span class="text-xs text-slate-400 ml-auto">{{ lesson.estimatedMinutes }} min</span>
                                }
                              </a>
                            }
                            @if (module.exam) {
                              <a [routerLink]="['/exams', module.exam.id, 'take']" 
                                 class="flex items-center gap-3 p-2 rounded-lg bg-amber-50 hover:bg-amber-100 transition-colors group">
                                <svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                                </svg>
                                <span class="text-sm text-amber-700 font-medium">{{ module.exam.title }}</span>
                                <span class="badge-warning ml-auto">{{ module.exam.passingScore }}% to pass</span>
                              </a>
                            }
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Sidebar -->
            <div>
              <div class="card p-6 sticky top-24">
                <h3 class="font-bold mb-4">Course Progress</h3>
                <div class="mb-4">
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-slate-500">Completed</span>
                    <span class="font-medium">{{ overallProgress() }}%</span>
                  </div>
                  <div class="progress-bar h-3">
                    <div class="progress-bar-fill" [style.width.%]="overallProgress()"></div>
                  </div>
                </div>
                @if (isCourseComplete()) {
                  <div class="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <svg class="w-12 h-12 text-green-500 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                    </svg>
                    <p class="font-bold text-green-700">Course Completed!</p>
                    <p class="text-sm text-green-600 mt-1">Great job finishing all modules.</p>
                  </div>
                } @else {
                  <button (click)="enrollAndStart()" class="btn-primary w-full">
                    {{ overallProgress() > 0 ? 'Continue Learning' : 'Start Learning' }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class CourseDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private courseService = inject(CourseService);
  private progressService = inject(StudentProgressService);

  courseId = '';

  course = this.courseService.currentCourse;
  isLoading = this.courseService.isLoading;
  overallProgress = this.progressService.overallProgress;

  ngOnInit() {
    this.courseId = this.route.snapshot.paramMap.get('courseId') || '';
    this.courseService.loadCourse(this.courseId);
    this.progressService.loadCourseProgress(this.courseId);
  }

  isCourseComplete(): boolean {
    return this.overallProgress() >= 100;
  }

  isLessonCompleted(lessonId: string): boolean {
    const course = this.progressService.currentCourse();
    if (!course) return false;

    for (const module of course.modules || []) {
      const lesson = module.lessons?.find(l => l.lessonId === lessonId);
      if (lesson) {
        return lesson.status === 'completed' || lesson.progressPercent === 100;
      }
    }
    return false;
  }

  isModuleComplete(moduleId: string): boolean {
    const course = this.progressService.currentCourse();
    if (!course) return false;

    const module = course.modules?.find(m => m.moduleId === moduleId);
    if (!module) return false;

    return module.completedLessons >= module.totalLessons && module.totalLessons > 0;
  }

  async enrollAndStart() {
    const course = this.course();
    if (course && course.modules.length > 0 && course.modules[0].lessons.length > 0) {
      // Enroll in course first
      await this.progressService.enrollInCourse(this.courseId);
      // Then navigate to first lesson
      const firstLesson = course.modules[0].lessons[0];
      this.router.navigate(['/courses', this.courseId, 'lessons', firstLesson.id]);
    }
  }
}

