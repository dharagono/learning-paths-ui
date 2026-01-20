import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../../environments/environment';

export interface Exam {
    id: string;
    title: string;
    instructions: string | null;
    timeLimitMinutes: number | null;
    maxAttempts: number;
    passingScore: number;
    shuffleQuestions: boolean;
    questions: Question[];
}

export interface Question {
    id: string;
    questionText: string;
    questionType: number;
    points: number;
    sortOrder: number;
    options: Option[];
}

export interface Option {
    id: string;
    optionText: string;
    sortOrder: number;
}

export interface ExamResult {
    attemptId: string;
    score: number;
    passingScore: number;
    passed: boolean;
    startedAt: string;
    completedAt: string | null;
    answers: AnswerResult[];
}

export interface AnswerResult {
    questionId: string;
    questionText: string;
    selectedOptionId: string | null;
    correctOptionId: string | null;
    isCorrect: boolean;
    pointsEarned: number;
    explanation: string | null;
}

interface ExamState {
    currentExam: Exam | null;
    currentResult: ExamResult | null;
    answers: Map<string, string>;
    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;
    startTime: Date | null;
}

@Injectable({
    providedIn: 'root'
})
export class ExamService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/exams`;

    private state = signal<ExamState>({
        currentExam: null,
        currentResult: null,
        answers: new Map(),
        isLoading: false,
        isSubmitting: false,
        error: null,
        startTime: null
    });

    // Selectors
    readonly currentExam = computed(() => this.state().currentExam);
    readonly currentResult = computed(() => this.state().currentResult);
    readonly answers = computed(() => this.state().answers);
    readonly isLoading = computed(() => this.state().isLoading);
    readonly isSubmitting = computed(() => this.state().isSubmitting);
    readonly error = computed(() => this.state().error);
    readonly startTime = computed(() => this.state().startTime);

    readonly answeredCount = computed(() => this.state().answers.size);
    readonly totalQuestions = computed(() => this.state().currentExam?.questions.length ?? 0);
    readonly allAnswered = computed(() => this.answeredCount() === this.totalQuestions());

    async loadExam(examId: string, languageId: number = 1): Promise<void> {
        this.patchState({ isLoading: true, error: null });

        try {
            const exam = await this.http
                .get<Exam>(`${this.apiUrl}/${examId}?languageId=${languageId}`)
                .toPromise();

            this.patchState({
                currentExam: exam ?? null,
                answers: new Map(),
                startTime: new Date(),
                isLoading: false
            });
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to load exam',
                isLoading: false
            });
        }
    }

    setAnswer(questionId: string, optionId: string): void {
        const currentAnswers = new Map(this.state().answers);
        currentAnswers.set(questionId, optionId);
        this.patchState({ answers: currentAnswers });
    }

    async submitExam(examId: string, languageId: number = 1): Promise<boolean> {
        this.patchState({ isSubmitting: true, error: null });

        try {
            const answers = Array.from(this.state().answers.entries()).map(([questionId, optionId]) => ({
                questionId,
                selectedOptionId: optionId,
                selectedOptionIds: null
            }));

            const result = await this.http
                .post<ExamResult>(`${this.apiUrl}/${examId}/submit?languageId=${languageId}`, { answers })
                .toPromise();

            this.patchState({
                currentResult: result ?? null,
                isSubmitting: false
            });

            return true;
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to submit exam',
                isSubmitting: false
            });
            return false;
        }
    }

    async loadResults(attemptId: string, languageId: number = 1): Promise<void> {
        this.patchState({ isLoading: true, error: null });

        try {
            const result = await this.http
                .get<ExamResult>(`${this.apiUrl}/attempts/${attemptId}?languageId=${languageId}`)
                .toPromise();

            this.patchState({
                currentResult: result ?? null,
                isLoading: false
            });
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to load results',
                isLoading: false
            });
        }
    }

    reset(): void {
        this.patchState({
            currentExam: null,
            currentResult: null,
            answers: new Map(),
            isLoading: false,
            isSubmitting: false,
            error: null,
            startTime: null
        });
    }

    private patchState(partial: Partial<ExamState>): void {
        this.state.update(current => ({ ...current, ...partial }));
    }
}
