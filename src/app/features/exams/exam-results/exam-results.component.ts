import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ExamService } from '../services/exam.service';

@Component({
  selector: 'app-exam-results',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50 py-8">
      <div class="max-w-3xl mx-auto px-6">
        @if (isLoading()) {
          <div class="card p-12 text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        } @else if (result(); as r) {
          <!-- Score Card -->
          <div class="card mb-6">
            <div class="card-body text-center py-8">
              <div 
                class="w-24 h-24 rounded-full mx-auto flex items-center justify-center mb-4"
                [class.bg-green-100]="r.passed"
                [class.bg-red-100]="!r.passed">
                @if (r.passed) {
                  <svg class="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                } @else {
                  <svg class="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                }
              </div>
              
              <h1 class="text-3xl font-bold mb-2" [class.text-green-600]="r.passed" [class.text-red-600]="!r.passed">
                {{ r.passed ? 'Congratulations!' : 'Not quite there yet' }}
              </h1>
              
              <p class="text-slate-500 mb-6">
                {{ r.passed ? 'You passed the exam!' : 'Keep studying and try again.' }}
              </p>

              <div class="flex justify-center gap-8 mb-6">
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary-600">{{ r.score | number:'1.0-0' }}%</div>
                  <div class="text-sm text-slate-500">Your Score</div>
                </div>
                <div class="text-center">
                  <div class="text-4xl font-bold text-slate-400">{{ r.passingScore }}%</div>
                  <div class="text-sm text-slate-500">Passing Score</div>
                </div>
              </div>

              <div class="flex justify-center gap-4">
                @if (r.passed && nextLessonUrl) {
                  <a [routerLink]="nextLessonUrl" class="btn-primary">
                    Continue Learning
                    <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                  </a>
                }
                <a routerLink="/dashboard" class="btn-secondary">
                  Back to Dashboard
                </a>
                @if (!r.passed) {
                  <a [routerLink]="['/exams', examId, 'take']" class="btn-primary">
                    Try Again
                  </a>
                }
              </div>
            </div>
          </div>

          <!-- Answer Review -->
          @if (r.answers.length > 0) {
            <div class="card">
              <div class="card-header">
                <h2 class="font-bold">Answer Review</h2>
              </div>
              <div class="divide-y divide-slate-100">
                @for (answer of r.answers; track answer.questionId; let i = $index) {
                  <div class="p-4">
                    <div class="flex items-start gap-3">
                      <div 
                        class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1"
                        [class.bg-green-100]="answer.isCorrect"
                        [class.text-green-600]="answer.isCorrect"
                        [class.bg-red-100]="!answer.isCorrect"
                        [class.text-red-600]="!answer.isCorrect">
                        @if (answer.isCorrect) {
                          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                          </svg>
                        } @else {
                          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
                          </svg>
                        }
                      </div>
                      <div class="flex-1">
                        <p class="font-medium mb-2">{{ i + 1 }}. {{ answer.questionText }}</p>
                        <p class="text-sm">
                          <span class="text-slate-500">Points earned:</span>
                          <span class="font-medium"> {{ answer.pointsEarned }}</span>
                        </p>
                        @if (answer.explanation) {
                          <div class="mt-2 p-3 bg-blue-50 text-blue-800 text-sm rounded-lg">
                            <strong>Explanation:</strong> {{ answer.explanation }}
                          </div>
                        }
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        }
      </div>
    </div>
  `
})
export class ExamResultsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private examService = inject(ExamService);

  examId = '';
  attemptId = '';
  nextLessonUrl: string[] | null = null;

  result = this.examService.currentResult;
  isLoading = this.examService.isLoading;

  ngOnInit() {
    this.examId = this.route.snapshot.paramMap.get('examId') || '';
    this.attemptId = this.route.snapshot.paramMap.get('attemptId') || '';

    // If we don't have results from the submit, load them
    if (!this.result()) {
      this.examService.loadResults(this.attemptId);
    }

    // Compute next lesson URL from result's course/module info (if backend provides it)
    const r = this.result() as any;
    if (r?.courseId && r?.nextLessonId) {
      this.nextLessonUrl = ['/courses', r.courseId, 'lessons', r.nextLessonId];
    }
  }
}
