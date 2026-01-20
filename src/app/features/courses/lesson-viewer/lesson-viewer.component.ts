import { Component, inject, OnInit, OnDestroy, computed, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../services/course.service';
import { StudentProgressService } from '../../progress/services/student-progress.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-lesson-viewer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50">
      <!-- Progress Header -->
      <div class="bg-gradient-to-r from-primary-600 to-primary-500 text-white">
        <div class="max-w-7xl mx-auto px-6 py-4">
          <div class="flex justify-between items-center mb-3">
            <div class="flex items-center gap-3">
              <a [routerLink]="['/courses', courseId]" class="text-white/80 hover:text-white">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
              </a>
              <div>
                <h1 class="text-xl font-bold">{{ lesson()?.title }}</h1>
                <p class="text-sm text-white/80">{{ course()?.title }}</p>
              </div>
            </div>
            <div class="text-right">
              <span class="text-2xl font-bold">{{ overallProgress() }}%</span>
              <p class="text-xs text-white/80">{{ completedCount() }} / {{ totalCount() }} lessons</p>
            </div>
          </div>
          
          <!-- Progress Bar -->
          <div class="progress-bar bg-white/20 h-2">
            <div class="progress-bar-fill bg-white" [style.width.%]="overallProgress()"></div>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-6 py-8 flex gap-8">
        <!-- Sidebar: Module & Lesson Navigation -->
        <aside class="w-80 shrink-0 hidden lg:block">
          <div class="card sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <div class="card-header">
              <h3 class="font-bold text-sm uppercase text-slate-500">Course Content</h3>
            </div>
            <nav class="p-2">
              @for (module of course()?.modules || []; track module.id) {
                <div class="mb-3">
                  <div class="px-3 py-2 font-medium text-sm text-slate-700">
                    {{ module.title }}
                  </div>
                  <div class="space-y-1">
                    @for (lesson of module.lessons; track lesson.id) {
                      <a 
                        [routerLink]="['/courses', courseId, 'lessons', lesson.id]"
                        class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors"
                        [class.bg-primary-100]="lesson.id === lessonId"
                        [class.text-primary-700]="lesson.id === lessonId"
                        [class.hover:bg-slate-100]="lesson.id !== lessonId">
                        @if (isLessonCompleted(lesson.id)) {
                          <svg class="w-4 h-4 text-green-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                          </svg>
                        } @else {
                          <div class="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0"></div>
                        }
                        <span class="truncate">{{ lesson.title }}</span>
                      </a>
                    }
                    @if (getModuleExam(module)) {
                      <a 
                        [routerLink]="['/exams', getModuleExam(module).id, 'take']"
                        class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-orange-600 hover:bg-orange-50">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                        </svg>
                        <span>Module Exam</span>
                      </a>
                    }
                  </div>
                </div>
              }
            </nav>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 min-w-0">
          @if (isLoading()) {
            <div class="card p-12 text-center">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p class="mt-4 text-slate-500">Loading lesson content...</p>
            </div>
          } @else if (lesson(); as l) {
            <article class="card">
              <div class="card-header">
                <div class="flex items-center gap-3">
                  <span class="badge-primary">{{ l.estimatedMinutes }} min</span>
                  @if (isCompleted()) {
                    <span class="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                      <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                      </svg>
                      Completed
                    </span>
                  }
                </div>
              </div>
              
              <div class="card-body prose max-w-none">
                @if (l.content) {
                  <div [innerHTML]="sanitizedContent()"></div>
                } @else {
                  <div class="p-8 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-lg">
                    <p class="font-medium">No content available for this lesson.</p>
                  </div>
                }
              </div>

              @if (l.resources.length > 0) {
                <div class="border-t border-slate-100 p-6">
                  <h4 class="font-bold mb-4">Resources</h4>
                  <div class="space-y-2">
                    @for (resource of l.resources; track resource.id) {
                      <a [href]="resource.externalUrl || resource.filePath" 
                         target="_blank"
                         class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                        <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                        </svg>
                        <span class="text-sm font-medium">{{ resource.displayName }}</span>
                      </a>
                    }
                  </div>
                </div>
              }
            </article>

            <!-- Navigation Footer -->
            <div class="mt-6 flex justify-between items-center">
              @if (!isCompleted()) {
                <button 
                  (click)="markComplete()"
                  [disabled]="isMarking()"
                  class="btn-primary">
                  @if (isMarking()) {
                    <div class="w-5 h-5 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Saving...
                  } @else {
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                    Mark as Complete
                  }
                </button>
              } @else {
                <span class="text-green-600 font-medium flex items-center gap-2">
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                  </svg>
                  Lesson completed!
                </span>
              }
              
              @if (isLastLessonInModule() && currentModuleExamId() && isCompleted()) {
                <!-- End of module with exam - show Take Exam button -->
                <a [routerLink]="['/exams', currentModuleExamId(), 'take']" class="btn-primary">
                  <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
                  </svg>
                  Take Module Exam
                </a>
              } @else if (nextLessonId()) {
                <button 
                  (click)="goToNext()"
                  class="btn-secondary">
                  Next Lesson
                  <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              } @else if (isCompleted()) {
                <a [routerLink]="['/courses', courseId]" class="btn-secondary">
                  <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                  </svg>
                  Course Complete!
                </a>
              }
            </div>
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .prose { line-height: 1.75; }
    .prose :deep(h1), .prose :deep(h2), .prose :deep(h3) { margin-top: 1.5rem; margin-bottom: 0.75rem; font-weight: 600; }
    .prose :deep(h2) { font-size: 1.5rem; }
    .prose :deep(h3) { font-size: 1.25rem; }
    .prose :deep(p) { margin-bottom: 1rem; }
    .prose :deep(ul), .prose :deep(ol) { margin-left: 1.5rem; margin-bottom: 1rem; }
    .prose :deep(li) { margin-bottom: 0.5rem; }
    .prose :deep(strong) { font-weight: 600; }
    .prose :deep(.alert), .prose :deep(.tip), .prose :deep(.warning), .prose :deep(.success) {
      padding: 1rem;
      border-radius: 0.5rem;
      margin: 1rem 0;
    }
    .prose :deep(.alert-warning), .prose :deep(.warning) { background: #fef3c7; border-left: 4px solid #f59e0b; }
    .prose :deep(.tip) { background: #dbeafe; border-left: 4px solid #3b82f6; }
    .prose :deep(.success) { background: #d1fae5; border-left: 4px solid #10b981; }
  `]
})
export class LessonViewerComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private courseService = inject(CourseService);
  private progressService = inject(StudentProgressService);
  private sanitizer = inject(DomSanitizer);
  private timeTracker?: ReturnType<typeof setInterval>;

  courseId = '';
  lessonId = '';
  isMarking = signal(false);

  course = this.courseService.currentCourse;
  lesson = this.courseService.currentLesson;
  isLoading = this.courseService.isLoading;
  overallProgress = this.progressService.overallProgress;
  completedCount = this.progressService.completedLessonsCount;
  totalCount = this.progressService.totalLessonsCount;
  progressByModule = this.progressService.progressByModule;
  currentLessonProgress = this.progressService.currentLesson;

  // Computed: is current lesson completed?
  isCompleted = computed(() => {
    const progress = this.currentLessonProgress();
    return progress?.status === 'completed' || progress?.progressPercent === 100;
  });

  // Computed: find next lesson ID (across all modules)
  nextLessonId = computed(() => {
    const course = this.course();
    if (!course) return null;

    let foundCurrent = false;
    for (const module of course.modules) {
      for (const lesson of module.lessons) {
        if (foundCurrent) {
          return lesson.id;
        }
        if (lesson.id === this.lessonId) {
          foundCurrent = true;
        }
      }
    }
    return null;
  });

  // Computed: is this the last lesson in the current module?
  isLastLessonInModule = computed(() => {
    const course = this.course();
    if (!course) return false;

    for (const module of course.modules) {
      const lessonIndex = module.lessons.findIndex(l => l.id === this.lessonId);
      if (lessonIndex >= 0) {
        // Found current lesson - is it the last in this module?
        return lessonIndex === module.lessons.length - 1;
      }
    }
    return false;
  });

  // Computed: find exam ID for current module (if any)
  currentModuleExamId = computed(() => {
    const course = this.course();
    if (!course) return null;

    // Find the module that contains the current lesson
    for (const module of course.modules) {
      const lessonInModule = module.lessons.find(l => l.id === this.lessonId);
      if (lessonInModule) {
        // Check if this module has an exam and return its ID
        return (module as any).exam?.id || null;
      }
    }
    return null;
  });

  sanitizedContent(): SafeHtml {
    const content = this.lesson()?.content || '';
    return this.sanitizer.bypassSecurityTrustHtml(content);
  }

  ngOnInit() {
    this.courseId = this.route.snapshot.paramMap.get('courseId') || '';
    this.lessonId = this.route.snapshot.paramMap.get('lessonId') || '';

    this.loadData();

    // Subscribe to route changes for lesson navigation
    this.route.paramMap.subscribe(params => {
      const newLessonId = params.get('lessonId') || '';
      if (newLessonId && newLessonId !== this.lessonId) {
        this.lessonId = newLessonId;
        this.loadData();
      }
    });

    // Track time spent every 30 seconds
    this.timeTracker = setInterval(() => {
      if (!this.isCompleted()) {
        this.progressService.updateLessonProgress(this.lessonId, 50, 30);
      }
    }, 30000);
  }

  private loadData() {
    this.courseService.loadCourse(this.courseId);
    this.courseService.loadLesson(this.courseId, this.lessonId);
    this.progressService.loadCourseProgress(this.courseId);
    this.progressService.setCurrentLesson(this.lessonId);
  }

  ngOnDestroy() {
    if (this.timeTracker) {
      clearInterval(this.timeTracker);
    }
  }

  async markComplete() {
    this.isMarking.set(true);
    try {
      await this.progressService.markLessonComplete(this.lessonId);
      // Reload progress to update UI
      await this.progressService.loadCourseProgress(this.courseId);
    } finally {
      this.isMarking.set(false);
    }
  }

  goToNext() {
    const nextId = this.nextLessonId();
    if (nextId) {
      this.router.navigate(['/courses', this.courseId, 'lessons', nextId]);
    }
  }

  isLessonCompleted(lessonId: string): boolean {
    // Get full course progress with all modules and lessons
    const course = this.progressService.currentCourse();
    if (!course) return false;

    // Search through all modules for this lesson
    for (const module of course.modules || []) {
      const lesson = module.lessons?.find(l => l.lessonId === lessonId);
      if (lesson) {
        return lesson.status === 'completed' || lesson.progressPercent === 100;
      }
    }
    return false;
  }

  getModuleExam(module: any): any {
    return module?.exam || null;
  }
}
