import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../../environments/environment';

export interface Course {
    id: string;
    slug: string;
    title: string;
    shortDescription: string;
    thumbnailUrl: string | null;
    durationMinutes: number;
    difficultyLevel: number;
    moduleCount: number;
    lessonCount: number;
}

export interface CourseDetail {
    id: string;
    slug: string;
    title: string;
    description: string;
    thumbnailUrl: string | null;
    durationMinutes: number;
    difficultyLevel: number;
    modules: Module[];
}

export interface Module {
    id: string;
    title: string;
    description: string | null;
    sortOrder: number;
    iconClass: string | null;
    isRequired: boolean;
    lessons: LessonSummary[];
    exam: ExamSummary | null;
}

export interface LessonSummary {
    id: string;
    title: string;
    sortOrder: number;
    estimatedMinutes: number;
    lessonType: number;
    isPreview: boolean;
}

export interface LessonDetail {
    id: string;
    title: string;
    content: string | null;
    videoUrl: string | null;
    lessonType: number;
    estimatedMinutes: number;
    resources: Resource[];
}

export interface Resource {
    id: string;
    displayName: string;
    description: string | null;
    resourceType: number;
    filePath: string | null;
    externalUrl: string | null;
}

export interface ExamSummary {
    id: string;
    title: string;
    timeLimitMinutes: number | null;
    maxAttempts: number;
    passingScore: number;
}

interface CourseState {
    courses: Course[];
    currentCourse: CourseDetail | null;
    currentLesson: LessonDetail | null;
    isLoading: boolean;
    error: string | null;
}

@Injectable({
    providedIn: 'root'
})
export class CourseService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/courses`;

    private state = signal<CourseState>({
        courses: [],
        currentCourse: null,
        currentLesson: null,
        isLoading: false,
        error: null
    });

    // Selectors
    readonly courses = computed(() => this.state().courses);
    readonly currentCourse = computed(() => this.state().currentCourse);
    readonly currentLesson = computed(() => this.state().currentLesson);
    readonly isLoading = computed(() => this.state().isLoading);
    readonly error = computed(() => this.state().error);

    readonly modules = computed(() => this.state().currentCourse?.modules ?? []);

    async loadCourses(languageId: number = 1): Promise<void> {
        this.patchState({ isLoading: true, error: null });

        try {
            const courses = await this.http
                .get<Course[]>(`${this.apiUrl}?languageId=${languageId}`)
                .toPromise();

            this.patchState({ courses: courses ?? [], isLoading: false });
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to load courses',
                isLoading: false
            });
        }
    }

    async loadCourse(courseId: string, languageId: number = 1): Promise<void> {
        this.patchState({ isLoading: true, error: null });

        try {
            const course = await this.http
                .get<CourseDetail>(`${this.apiUrl}/${courseId}?languageId=${languageId}`)
                .toPromise();

            this.patchState({ currentCourse: course ?? null, isLoading: false });
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to load course',
                isLoading: false
            });
        }
    }

    async loadLesson(courseId: string, lessonId: string, languageId: number = 1): Promise<void> {
        this.patchState({ isLoading: true, error: null });

        try {
            const lesson = await this.http
                .get<LessonDetail>(`${this.apiUrl}/${courseId}/lessons/${lessonId}?languageId=${languageId}`)
                .toPromise();

            this.patchState({ currentLesson: lesson ?? null, isLoading: false });
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to load lesson',
                isLoading: false
            });
        }
    }

    clearCurrentCourse(): void {
        this.patchState({ currentCourse: null, currentLesson: null });
    }

    clearError(): void {
        this.patchState({ error: null });
    }

    private patchState(partial: Partial<CourseState>): void {
        this.state.update(current => ({ ...current, ...partial }));
    }
}
