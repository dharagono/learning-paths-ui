import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators, FormControl, AbstractControl } from '@angular/forms';
import { InstructorService } from '../../../core/services/instructor.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-course-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="p-6">
      <header class="flex justify-between items-center mb-8">
        <div>
          <a routerLink="/instructor/courses" class="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">← Back to Courses</a>
          <h1 class="text-2xl font-bold text-slate-800">{{ isEditMode() ? 'Edit Course' : 'Create Course' }}</h1>
        </div>
        <div class="flex gap-3">
          <button (click)="saveDraft()" [disabled]="isSaving()" class="btn-secondary flex items-center gap-2">
            <span *ngIf="isSaving()" class="animate-spin material-icons text-sm">refresh</span>
            {{ isSaving() ? 'Saving...' : 'Save Draft' }}
          </button>
          <button (click)="publish()" [disabled]="isSaving()" class="btn-primary">Publish</button>
        </div>
      </header>

      <form [formGroup]="courseForm">
        <div class="grid lg:grid-cols-3 gap-6">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Course Info -->
            <div class="card">
              <div class="card-header">
                <h2 class="font-bold">Course Information</h2>
              </div>
              <div class="card-body space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Course Title *</label>
                  <input type="text" formControlName="title" 
                         class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                         placeholder="e.g., Introduction to emSign">
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Short Description</label>
                  <input type="text" formControlName="shortDescription"
                         class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                         placeholder="Brief summary for course cards">
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Full Description</label>
                  <textarea formControlName="description" rows="4"
                            class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                            placeholder="Detailed course description"></textarea>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Difficulty Level</label>
                    <select formControlName="difficultyLevel"
                            class="w-full px-4 py-2 border border-slate-200 rounded-lg">
                      <option value="1">Beginner</option>
                      <option value="2">Intermediate</option>
                      <option value="3">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Duration (minutes)</label>
                    <input type="number" formControlName="durationMinutes"
                           class="w-full px-4 py-2 border border-slate-200 rounded-lg">
                  </div>
                </div>
              </div>
            </div>

            <!-- Modules -->
            <div class="card">
              <div class="card-header flex justify-between items-center">
                <h2 class="font-bold">Modules</h2>
                <button type="button" (click)="addModule()" class="btn-secondary text-sm">
                  <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                  </svg>
                  Add Module
                </button>
              </div>
              <div class="divide-y divide-slate-100" formArrayName="modules">
                @for (module of modules.controls; track $index; let i = $index) {
                  <div class="p-4" [formGroupName]="i">
                    <div class="flex items-start gap-4">
                      <div class="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm shrink-0">
                        {{ i + 1 }}
                      </div>
                      <div class="flex-1 space-y-3">
                        <input type="text" formControlName="title"
                               class="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                               placeholder="Module Title">
                        
                        <!-- Lessons -->
                        <div class="pl-4 space-y-2">
                          <h4 class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Lessons</h4>
                          <div formArrayName="lessons" class="space-y-2">
                            @for (lesson of getModuleLessons(i).controls; track $index; let j = $index) {
                              <div class="flex items-center gap-2" [formGroupName]="j">
                                <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                                </svg>
                                <input type="text" formControlName="title"
                                       class="flex-1 px-3 py-1.5 border border-slate-200 rounded text-sm"
                                       placeholder="Lesson Title">
                                
                                <ng-container *ngIf="lesson.value.id">
                                  <a [routerLink]="['/instructor/lessons', lesson.value.id, 'builder']" 
                                     class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1 px-2 border-r border-slate-200"
                                     title="Open Lesson Builder">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                    </svg>
                                    Content
                                  </a>
                                </ng-container>
                                <span *ngIf="!lesson.value.id" class="text-xs text-amber-600 px-2 border-r border-slate-200">Save to edit content</span>

                                <button type="button" (click)="removeLesson(i, j)" class="text-red-500 hover:text-red-600">
                                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                                  </svg>
                                </button>
                              </div>
                            }
                          </div>
                          <button type="button" (click)="addLesson(i)" class="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1 mt-2">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                            </svg>
                            Add Lesson
                          </button>
                        </div>

                        <!-- Exam Section -->
                        <div class="pl-4 mt-4 pt-2 border-t border-slate-50">
                          <h4 class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Assessment</h4>
                          <!-- We check if 'exam' control exists and is not null -->
                          <div *ngIf="getModuleExam(i); else noExam">
                             <div [formGroup]="getModuleExam(i)!" class="flex items-center gap-2 p-2 bg-amber-50 rounded border border-amber-100">
                                <span class="material-icons text-amber-500 text-sm">assignment</span>
                                <input type="text" formControlName="title"
                                       class="flex-1 px-3 py-1.5 border border-slate-200 rounded text-sm bg-white"
                                       placeholder="Exam Title">
                                <span *ngIf="getModuleExam(i)?.value.id" class="text-xs text-green-600 px-2">Saved</span>
                                <!-- Add Edit Content Link -->
                                <ng-container *ngIf="getModuleExam(i) as examGroup">
                                  <a *ngIf="examGroup.value.id"
                                     [routerLink]="['/instructor/exams', examGroup.value.id, 'builder']" 
                                     class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1 px-2 border-l border-slate-200"
                                     title="Edit Exam Questions">
                                    <span class="material-icons text-sm">edit</span>
                                    Questions
                                  </a>
                                  <span *ngIf="!examGroup.value.id" 
                                        class="text-slate-400 text-sm px-2 border-l border-slate-200 cursor-help flex items-center gap-1" 
                                        title="Save course to configure questions">
                                    <span class="material-icons text-sm">lock</span>
                                    Questions (Save first)
                                  </span>
                                </ng-container>
                                <button type="button" (click)="removeExam(i)" class="text-red-500 hover:text-red-600 p-1">
                                  <span class="material-icons text-sm">delete</span>
                                </button>
                             </div>
                          </div>
                          <ng-template #noExam>
                            <button type="button" (click)="addExam(i)" class="text-amber-600 hover:text-amber-700 text-sm font-medium flex items-center gap-1">
                              <span class="material-icons text-sm">add_circle</span>
                              Add Exam
                            </button>
                          </ng-template>
                        </div>

                      </div>
                      <button type="button" (click)="removeModule(i)" class="text-red-500 hover:text-red-600" title="Delete Module">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                }
                @if (modules.length === 0) {
                  <div class="p-8 text-center text-slate-500">
                    <p>No modules yet. Click "Add Module" to get started.</p>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Thumbnail -->
            <div class="card">
              <div class="card-header">
                <h3 class="font-bold text-sm">Thumbnail</h3>
              </div>
              <div class="card-body">
                <div *ngIf="!thumbnailPreview()" (click)="fileInput.click()" class="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-primary-400 transition-colors cursor-pointer">
                  <svg class="w-10 h-10 text-slate-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  <p class="text-sm text-slate-500">Click to upload</p>
                  <p class="text-xs text-slate-400">PNG, JPG up to 2MB</p>
                </div>
                
                <div *ngIf="thumbnailPreview()" class="relative group">
                    <img [src]="thumbnailPreview()" class="w-full h-40 object-cover rounded-lg">
                    <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg">
                        <button (click)="fileInput.click()" class="text-white text-sm hover:underline">Change</button>
                    </div>
                </div>
                
                <input #fileInput type="file" class="hidden" (change)="onFileSelected($event)" accept="image/*">
              </div>
            </div>

            <!-- Status -->
            <div class="card">
              <div class="card-header">
                <h3 class="font-bold text-sm">Status</h3>
              </div>
              <div class="card-body">
                <div class="flex items-center gap-3">
                  <div class="w-3 h-3 rounded-full" [class.bg-amber-500]="!isPublished()" [class.bg-green-500]="isPublished()"></div>
                  <span class="text-sm">{{ isPublished() ? 'Published' : 'Draft' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  `
})
export class CourseEditorComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  public instructorService = inject(InstructorService);
  public http = inject(HttpClient);

  isEditMode = signal(false);
  isPublished = signal(false);
  isSaving = signal(false);
  thumbnailPreview = signal<string | null>(null);
  courseId = '';

  courseForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    shortDescription: [''],
    description: [''],
    difficultyLevel: [1],
    durationMinutes: [null],
    modules: this.fb.array([])
  });

  get modules(): FormArray {
    return this.courseForm.get('modules') as FormArray;
  }

  ngOnInit() {
    this.courseId = this.route.snapshot.paramMap.get('courseId') || '';
    if (this.courseId) {
      this.isEditMode.set(true);
      this.loadCourse();
    }
  }

  async loadCourse() {
    try {
      this.instructorService.getCourse(this.courseId).subscribe({
        next: (course) => {
          this.courseForm.patchValue({
            title: course.title,
            shortDescription: course.shortDescription,
            description: course.description,
            difficultyLevel: course.difficultyLevel,
            durationMinutes: course.durationMinutes
          });
          this.isPublished.set(course.isPublished);
          if (course.thumbnailUrl) {
            this.thumbnailPreview.set(course.thumbnailUrl);
          }

          // Populate modules FormArray
          if (course.modules) {
            this.modules.clear();
            for (const mod of course.modules) {
              const moduleGroup = this.fb.group({
                id: [mod.id],
                title: [mod.title, Validators.required],
                lessons: this.fb.array([]),
                exam: [null]
              });

              // Add lessons
              const lessonsArray = moduleGroup.get('lessons') as FormArray;
              if (mod.lessons) {
                for (const lesson of mod.lessons) {
                  lessonsArray.push(this.fb.group({
                    id: [lesson.id],
                    title: [lesson.title, Validators.required],
                    estimatedMinutes: [lesson.estimatedMinutes || 5]
                  }));
                }
              }

              // Add Exam if present
              if (mod.exam) {
                const examGroup = this.fb.group({
                  id: [mod.exam.id],
                  title: [mod.exam.title, Validators.required],
                  passingScore: [mod.exam.passingScore],
                  maxAttempts: [mod.exam.maxAttempts],
                  timeLimitMinutes: [mod.exam.timeLimitMinutes]
                });
                moduleGroup.setControl('exam', examGroup as any);
              }

              this.modules.push(moduleGroup);
            }
          }
        },
        error: (err) => console.error('Failed to load course', err)
      });
    } catch (err) {
      console.error('Failed to load course', err);
    }
  }

  // Modules
  addModule() {
    const moduleGroup = this.fb.group({
      id: [null],
      title: ['', Validators.required],
      lessons: this.fb.array([]),
      exam: [null]
    });
    this.modules.push(moduleGroup);
  }

  removeModule(index: number) {
    const moduleGroup = this.modules.at(index);
    const moduleId = moduleGroup.value.id;

    if (moduleId) {
      if (confirm('Are you sure? This will delete the module and all its lessons/exams permanently.')) {
        this.instructorService.deleteModule(moduleId).subscribe({
          next: () => this.modules.removeAt(index),
          error: (err) => alert('Failed to delete module: ' + err.message)
        });
      }
    } else {
      this.modules.removeAt(index);
    }
  }

  // Lessons
  getModuleLessons(moduleIndex: number): FormArray {
    return this.modules.at(moduleIndex).get('lessons') as FormArray;
  }

  addLesson(moduleIndex: number) {
    const lessons = this.getModuleLessons(moduleIndex);
    lessons.push(this.fb.group({
      id: [null],
      title: ['', Validators.required],
      estimatedMinutes: [5]
    }));
  }

  removeLesson(moduleIndex: number, lessonIndex: number) {
    const lessons = this.getModuleLessons(moduleIndex);
    const lesson = lessons.at(lessonIndex);
    const lessonId = lesson.value.id;

    if (lessonId) {
      if (confirm('Delete this lesson?')) {
        this.instructorService.deleteLesson(lessonId).subscribe({
          next: () => lessons.removeAt(lessonIndex),
          error: (err) => alert('Failed to delete lesson: ' + err.message)
        });
      }
    } else {
      lessons.removeAt(lessonIndex);
    }
  }

  // Exams
  getModuleExam(moduleIndex: number): FormGroup | null {
    // We return the FormGroup if it exists
    const control = this.modules.at(moduleIndex).get('exam');
    return control?.value ? (control as unknown as FormGroup) : null;
    // Note: In reactive forms, if a control holds a subgroup, get('exam') returns the AbstractControl which IS the FormGroup.
    // BUT here we were initializing it as new FormControl(null).
    // addExam REPLACES it with a FormGroup.
    // So we should check if get('exam') instance of FormGroup.
    // For safety, let's simplify:

    const possibleGroup = this.modules.at(moduleIndex).get('exam');
    if (possibleGroup instanceof FormGroup) {
      return possibleGroup as FormGroup;
    }
    return null;
  }

  addExam(moduleIndex: number) {
    const moduleGroup = this.modules.at(moduleIndex) as FormGroup;

    const examGroup = this.fb.group({
      id: [null],
      title: ['Module Exam', Validators.required],
      passingScore: [80],
      maxAttempts: [3],
      timeLimitMinutes: [30]
    });

    // Remove old control and add new group
    moduleGroup.removeControl('exam');
    moduleGroup.addControl('exam', examGroup);
  }

  removeExam(moduleIndex: number) {
    const moduleGroup = this.modules.at(moduleIndex) as FormGroup;
    const examGroup = moduleGroup.get('exam') as FormGroup;

    if (!examGroup) return;

    const examId = examGroup.value.id;
    if (examId) {
      if (confirm('Delete this exam?')) {
        this.instructorService.deleteExam(examId).subscribe({
          next: () => {
            moduleGroup.removeControl('exam');
            moduleGroup.addControl('exam', new FormControl(null));
          },
          error: (err) => alert('Failed to delete exam: ' + err.message)
        });
      }
    } else {
      moduleGroup.removeControl('exam');
      moduleGroup.addControl('exam', new FormControl(null));
    }
  }

  // File Upload Helper
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.thumbnailPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async saveDraft() {
    if (this.courseForm.invalid && !this.isEditMode()) {
      this.courseForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);

    try {
      // 1. Save Course
      await this.saveCourseDetails();

      // 2. Save Modules & Children
      await this.saveModulesStructure();

      this.isSaving.set(false);
    } catch (e: any) {
      console.error('Save failed', e);
      this.isSaving.set(false);
      alert('Failed to save: ' + (e.message || e));
    }
  }

  async saveCourseDetails() {
    const formVal = this.courseForm.value;
    const courseData = {
      title: formVal.title,
      shortDescription: formVal.shortDescription,
      description: formVal.description,
      difficultyLevel: Number(formVal.difficultyLevel),
      durationMinutes: formVal.durationMinutes,
      thumbnailUrl: this.thumbnailPreview(),
      isPublished: false
    };

    if (this.isEditMode() && this.courseId) {
      await this.instructorService.updateCourse(this.courseId, courseData).toPromise();
    } else {
      const res = await this.instructorService.createCourse(courseData).toPromise();
      this.courseId = res.id;
      this.isEditMode.set(true);
      window.history.replaceState({}, '', `/instructor/courses/${this.courseId}/edit`);
    }
  }

  async saveModulesStructure() {
    if (!this.courseId) return;

    // Iterate modules
    for (let i = 0; i < this.modules.controls.length; i++) {
      const moduleControl = this.modules.at(i);
      const moduleVal = moduleControl.value;

      let moduleId = moduleVal.id;

      // Save Module
      if (moduleId) {
        await this.instructorService.updateModule(moduleId, { title: moduleVal.title }).toPromise();
      } else {
        const res = await this.instructorService.createModule(this.courseId, { title: moduleVal.title }).toPromise();
        moduleId = res.id;
        moduleControl.patchValue({ id: moduleId });
      }

      // Save Lessons for this module
      const lessonsArray = moduleControl.get('lessons') as FormArray;
      for (let j = 0; j < lessonsArray.controls.length; j++) {
        const lessonControl = lessonsArray.at(j);
        const lessonVal = lessonControl.value;

        if (lessonVal.id) {
          await this.instructorService.updateLessonDetails(lessonVal.id, {
            title: lessonVal.title,
            estimatedMinutes: lessonVal.estimatedMinutes
          }).toPromise();
        } else {
          const res = await this.instructorService.createLesson(moduleId, {
            title: lessonVal.title,
            estimatedMinutes: lessonVal.estimatedMinutes || 5,
            content: '', // Start empty
            contentBlocks: '[]'
          }).toPromise();
          lessonControl.patchValue({ id: res.id });
        }
      }

      // Save Exam for this module
      // We need to check if 'exam' contains a FormGroup (meaning it's active)
      const examControl = moduleControl.get('exam');
      if (examControl instanceof FormGroup) {
        const examVal = examControl.value;
        if (examVal.id) {
          await this.instructorService.updateExam(examVal.id, {
            title: examVal.title,
            passingScore: examVal.passingScore,
            maxAttempts: examVal.maxAttempts,
            timeLimitMinutes: examVal.timeLimitMinutes
          }).toPromise();
        } else {
          const res = await this.instructorService.createExam(moduleId, {
            title: examVal.title,
            passingScore: examVal.passingScore || 80,
            maxAttempts: examVal.maxAttempts || 3,
            timeLimitMinutes: examVal.timeLimitMinutes || 30
          }).toPromise();
          examControl.patchValue({ id: res.id });
        }
      }
    }
  }

  async publish() {
    if (!this.courseId || this.courseForm.invalid) {
      alert('Please save a valid course first.');
      return;
    }

    await this.saveDraft();

    try {
      await this.http.post(`${environment.apiUrl}/api/instructor/courses/${this.courseId}/publish`, {}).toPromise();
      this.isPublished.set(true);
      alert('Course published successfully!');
    } catch (e: any) {
      console.error('Publish failed', e);
      alert('Failed to publish: ' + (e.error || e.message));
    }
  }
}
