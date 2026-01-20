import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule, Validators } from '@angular/forms';
import { InstructorService } from '../../../core/services/instructor.service';

@Component({
  selector: 'app-exam-builder',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="p-6 max-w-4xl mx-auto">
      <header class="mb-8">
        <a routerLink="/instructor/courses" class="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">← Back to Courses</a>
        <div class="flex justify-between items-start">
          <div>
            <h1 class="text-2xl font-bold text-slate-800">{{ examTitle() }}</h1>
            <p class="text-slate-500 text-sm mt-1">Exam Builder</p>
          </div>
          <div class="flex gap-2">
            <div class="text-right mr-4">
              <div class="text-sm font-medium text-slate-700">Total Points</div>
              <div class="text-2xl font-bold text-primary-600">{{ totalPoints() }}</div>
            </div>
            <button (click)="openAddQuestionModal()" class="btn-primary flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
              </svg>
              Add Question
            </button>
          </div>
        </div>
      </header>

      <!-- Questions List -->
      <div class="space-y-6">
        @for (question of questions(); track question.id; let i = $index) {
          <div class="card p-6">
            <div class="flex justify-between items-start mb-4">
              <div class="flex items-start gap-3">
                <span class="bg-slate-100 text-slate-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm shrink-0">
                  {{ i + 1 }}
                </span>
                <div>
                  <h3 class="font-medium text-lg text-slate-800">{{ question.questionText }}</h3>
                  <div class="text-sm text-slate-500 mt-1" [innerHTML]="question.explanation"></div>
                </div>
              </div>
              <div class="flex items-center gap-4">
                <span class="text-sm font-medium text-slate-600 bg-slate-50 px-2 py-1 rounded">
                  {{ question.points }} pts
                </span>
                <button (click)="deleteQuestion(question.id)" class="text-red-500 hover:text-red-700">
                  <span class="material-icons">delete</span>
                </button>
              </div>
            </div>

            <!-- Options -->
            <div class="pl-11 space-y-2">
              @for (option of question.options; track option.id) {
                <div class="flex items-center gap-3 p-3 rounded-lg border" 
                     [class.border-green-200]="option.isCorrect" 
                     [class.bg-green-50]="option.isCorrect"
                     [class.border-slate-100]="!option.isCorrect">
                  <div class="w-4 h-4 rounded-full border flex items-center justify-center"
                       [class.border-green-500]="option.isCorrect"
                       [class.border-slate-300]="!option.isCorrect">
                    <div *ngIf="option.isCorrect" class="w-2 h-2 rounded-full bg-green-500"></div>
                  </div>
                  <span [class.font-medium]="option.isCorrect" [class.text-green-800]="option.isCorrect">
                    {{ option.text }}
                  </span>
                  <span *ngIf="option.isCorrect" class="ml-auto text-xs text-green-600 font-medium px-2 py-0.5 bg-green-100 rounded-full">
                    Correct Answer
                  </span>
                </div>
              }
            </div>
          </div>
        }
        
        @if (questions().length === 0) {
          <div class="text-center py-12 bg-slate-50 rounded-lg border border-dashed border-slate-300">
            <svg class="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <h3 class="text-lg font-medium text-slate-900">No questions yet</h3>
            <p class="text-slate-500 mt-1">Get started by adding your first question.</p>
          </div>
        }
      </div>

      <!-- Add Question Modal -->
      <div *ngIf="isModalOpen()" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div class="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 class="text-xl font-bold">Add Question</h2>
            <button (click)="closeModal()" class="text-slate-400 hover:text-slate-600">
              <span class="material-icons">close</span>
            </button>
          </div>
          
          <div class="p-6">
            <form [formGroup]="questionForm" (ngSubmit)="saveQuestion()">
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Question Text *</label>
                  <textarea formControlName="questionText" rows="3" 
                            class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"></textarea>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Points</label>
                    <input type="number" formControlName="points" 
                           class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Explanation (Optional)</label>
                    <input type="text" formControlName="explanation" 
                           class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                           placeholder="Why is the answer correct?">
                  </div>
                </div>

                <!-- Options -->
                <div>
                  <div class="flex justify-between items-center mb-2">
                    <label class="block text-sm font-medium text-slate-700">Options</label>
                    <button type="button" (click)="addOption()" class="text-sm text-primary-600 font-medium hover:underline">
                      + Add Option
                    </button>
                  </div>
                  
                  <div formArrayName="options" class="space-y-3">
                    @for (option of options.controls; track $index; let i = $index) {
                      <div [formGroupName]="i" class="flex items-center gap-3">
                        <input type="radio" 
                               [checked]="option.value.isCorrect" 
                               (change)="setCorrectOption(i)"
                               name="correctOption"
                               class="w-4 h-4 text-primary-600 focus:ring-primary-500 cursor-pointer">
                        
                        <input type="text" formControlName="text" 
                               class="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                               placeholder="Option text">
                        
                        <button type="button" (click)="removeOption(i)" class="text-slate-400 hover:text-red-500" [disabled]="options.length <= 2">
                          <span class="material-icons">close</span>
                        </button>
                      </div>
                    }
                  </div>
                  <p *ngIf="questionForm.hasError('noCorrectOption') && questionForm.touched" class="text-red-500 text-xs mt-1">
                    Please select one correct answer.
                  </p>
                </div>
              </div>

              <div class="mt-8 flex justify-end gap-3">
                <button type="button" (click)="closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                <button type="submit" [disabled]="questionForm.invalid || isSaving()" 
                        class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2">
                  <span *ngIf="isSaving()" class="animate-spin material-icons text-sm">refresh</span>
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .material-icons { font-size: 20px; }
  `]
})
export class ExamBuilderComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private instructorService = inject(InstructorService);
  private fb = inject(FormBuilder);

  examId = '';
  examTitle = signal('');
  questions = signal<any[]>([]);
  isModalOpen = signal(false);
  isSaving = signal(false);

  questionForm: FormGroup = this.fb.group({
    questionText: ['', Validators.required],
    points: [1, [Validators.required, Validators.min(0)]],
    explanation: [''],
    options: this.fb.array([])
  });

  ngOnInit() {
    this.examId = this.route.snapshot.paramMap.get('examId') || '';
    if (this.examId) {
      this.loadExam();
    }
  }

  get options() {
    return this.questionForm.get('options') as FormArray;
  }

  totalPoints = computed(() => this.questions().reduce((sum, q) => sum + q.points, 0));

  loadExam() {
    this.isSaving.set(true); // Reuse isSaving for loading
    this.instructorService.getExam(this.examId).subscribe({
      next: (exam) => {
        this.examTitle.set(exam.title);
        this.questions.set(exam.questions || []);
        this.isSaving.set(false);
      },
      error: (err) => {
        console.error('Failed to load exam', err);
        alert('Failed to load exam. Please check console for details. ID: ' + this.examId);
        this.isSaving.set(false);
      }
    });
  }

  openAddQuestionModal() {
    console.log('Opening Add Question Modal');
    try {
      if (!this.questionForm) {
        console.error('Question Form is missing!');
        alert('Internal Error: Question Form initialized incorrectly.');
        return;
      }

      this.questionForm.reset({ points: 1 });
      console.log('Form Reset');

      this.options.clear();
      console.log('Options Cleared');

      // Add 4 default options
      for (let i = 0; i < 4; i++) {
        this.addOption();
      }
      console.log('Options Added');

      this.isModalOpen.set(true);
      console.log('Modal State set to true');
    } catch (e) {
      console.error('Error opening modal', e);
      alert('Error opening question dialog: ' + e);
    }
  }

  closeModal() {
    this.isModalOpen.set(false);
  }

  addOption() {
    this.options.push(this.fb.group({
      text: ['', Validators.required],
      isCorrect: [false]
    }));
  }

  removeOption(index: number) {
    if (this.options.length <= 2) return;
    this.options.removeAt(index);
  }

  setCorrectOption(index: number) {
    this.options.controls.forEach((ctrl, i) => {
      ctrl.patchValue({ isCorrect: i === index });
    });
  }

  saveQuestion() {
    if (this.questionForm.invalid) return;

    // Validate correct option
    const optionsVal = this.questionForm.value.options;
    if (!optionsVal.some((o: any) => o.isCorrect)) {
      alert('Please select a correct answer');
      return;
    }

    this.isSaving.set(true);
    const formVal = this.questionForm.value;

    this.instructorService.addQuestion(this.examId, {
      questionText: formVal.questionText,
      explanation: formVal.explanation,
      points: formVal.points,
      options: formVal.options
    }).subscribe({
      next: (res) => {
        this.questions.update(qs => [...qs, { ...formVal, id: res.id }]);
        this.closeModal();
        this.isSaving.set(false);
      },
      error: (err) => {
        alert('Failed to add question');
        console.error(err);
        this.isSaving.set(false);
      }
    });
  }

  deleteQuestion(questionId: string) {
    if (!confirm('Delete this question?')) return;

    this.instructorService.deleteQuestion(questionId).subscribe({
      next: () => {
        this.questions.update(qs => qs.filter(q => q.id !== questionId));
      },
      error: (err) => alert('Failed to delete question')
    });
  }
}
