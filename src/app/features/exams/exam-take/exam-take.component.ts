import { Component, inject, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ExamService } from '../services/exam.service';

@Component({
  selector: 'app-exam-take',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-slate-50">
      @if (isLoading()) {
        <div class="flex items-center justify-center min-h-screen">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      } @else if (exam(); as e) {
        <!-- Exam Header -->
        <div class="bg-white border-b border-slate-200 sticky top-0 z-10">
          <div class="max-w-4xl mx-auto px-6 py-4">
            <div class="flex justify-between items-center">
              <div>
                <h1 class="text-xl font-bold">{{ e.title }}</h1>
                <p class="text-sm text-slate-500">{{ answeredCount() }} of {{ e.questions.length }} answered</p>
              </div>
              <div class="flex items-center gap-4">
                @if (e.timeLimitMinutes) {
                  <div class="text-lg font-mono font-bold" [class.text-red-600]="timeRemaining() < 60">
                    {{ formatTime(timeRemaining()) }}
                  </div>
                }
                <button 
                  (click)="submitExam()"
                  [disabled]="isSubmitting() || !allAnswered()"
                  class="btn-primary">
                  @if (isSubmitting()) {
                    <svg class="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  }
                  Submit Exam
                </button>
              </div>
            </div>
            <!-- Progress bar -->
            <div class="progress-bar mt-3">
              <div class="progress-bar-fill" [style.width.%]="(answeredCount() / e.questions.length) * 100"></div>
            </div>
          </div>
        </div>

        @if (e.instructions) {
          <div class="max-w-4xl mx-auto px-6 pt-6">
            <div class="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg">
              <p class="font-medium">{{ e.instructions }}</p>
            </div>
          </div>
        }

        <!-- Questions -->
        <div class="max-w-4xl mx-auto px-6 py-6 space-y-6">
          @for (question of e.questions; track question.id; let i = $index) {
            <div class="card" [id]="'q-' + question.id">
              <div class="card-header">
                <div class="flex justify-between items-center">
                  <span class="font-bold">Question {{ i + 1 }}</span>
                  <span class="text-sm text-slate-500">{{ question.points }} point(s)</span>
                </div>
              </div>
              <div class="card-body">
                <p class="text-lg mb-4">{{ question.questionText }}</p>
                
                <div class="space-y-2">
                  @for (option of question.options; track option.id) {
                    <button 
                      (click)="selectOption(question.id, option.id)"
                      class="w-full text-left p-4 rounded-lg border-2 transition-all"
                      [class.border-primary-500]="isSelected(question.id, option.id)"
                      [class.bg-primary-50]="isSelected(question.id, option.id)"
                      [class.border-slate-200]="!isSelected(question.id, option.id)"
                      [class.hover:border-slate-300]="!isSelected(question.id, option.id)">
                      <div class="flex items-center gap-3">
                        <div 
                          class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                          [class.border-primary-500]="isSelected(question.id, option.id)"
                          [class.bg-primary-500]="isSelected(question.id, option.id)"
                          [class.border-slate-300]="!isSelected(question.id, option.id)">
                          @if (isSelected(question.id, option.id)) {
                            <div class="w-2 h-2 rounded-full bg-white"></div>
                          }
                        </div>
                        <span>{{ option.optionText }}</span>
                      </div>
                    </button>
                  }
                </div>
              </div>
            </div>
          }

          <!-- Submit Button (Bottom) -->
          <div class="flex justify-end pt-4">
            <button 
              (click)="submitExam()"
              [disabled]="isSubmitting() || !allAnswered()"
              class="btn-primary text-lg px-8 py-3">
              @if (isSubmitting()) {
                Submitting...
              } @else if (!allAnswered()) {
                Answer all questions to submit
              } @else {
                Submit Exam
              }
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class ExamTakeComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private examService = inject(ExamService);

  examId = '';
  timeRemaining = signal(0);
  private timerInterval?: ReturnType<typeof setInterval>;

  exam = this.examService.currentExam;
  isLoading = this.examService.isLoading;
  isSubmitting = this.examService.isSubmitting;
  answeredCount = this.examService.answeredCount;
  allAnswered = this.examService.allAnswered;

  ngOnInit() {
    this.examId = this.route.snapshot.paramMap.get('examId') || '';
    this.examService.loadExam(this.examId);

    // Start timer if time limited
    this.timerInterval = setInterval(() => {
      const exam = this.exam();
      if (exam?.timeLimitMinutes && this.examService.startTime()) {
        const elapsed = Math.floor((Date.now() - this.examService.startTime()!.getTime()) / 1000);
        const remaining = (exam.timeLimitMinutes * 60) - elapsed;
        this.timeRemaining.set(Math.max(0, remaining));

        if (remaining <= 0) {
          this.submitExam();
        }
      }
    }, 1000);
  }

  ngOnDestroy() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  selectOption(questionId: string, optionId: string) {
    this.examService.setAnswer(questionId, optionId);
  }

  isSelected(questionId: string, optionId: string): boolean {
    return this.examService.answers().get(questionId) === optionId;
  }

  async submitExam() {
    const success = await this.examService.submitExam(this.examId);
    if (success) {
      const result = this.examService.currentResult();
      if (result) {
        this.router.navigate(['/exams', this.examId, 'results', result.attemptId]);
      }
    }
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}
