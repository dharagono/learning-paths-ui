import { Injectable, computed, signal, inject, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../../environments/environment';

export interface LessonProgress {
    lessonId: string;
    status: 'not_started' | 'in_progress' | 'completed';
    progressPercent: number;
    timeSpentSeconds: number;
    lastAccessedAt: Date | null;
    completedAt: Date | null;
}

export interface ModuleProgress {
    moduleId: string;
    title: string;
    totalLessons: number;
    completedLessons: number;
    lessons: LessonProgress[];
}

export interface CourseProgress {
    courseId: string;
    courseTitle: string;
    enrolledAt: Date;
    completedAt: Date | null;
    overallProgress: number;
    modules: ModuleProgress[];
}

interface ProgressState {
    currentCourse: CourseProgress | null;
    allEnrollments: CourseProgress[];
    currentLessonId: string | null;
    isLoading: boolean;
    error: string | null;
}

@Injectable({
    providedIn: 'root'
})
export class StudentProgressService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/progress`;

    // ===== STATE (Signals) =====
    private state = signal<ProgressState>({
        currentCourse: null,
        allEnrollments: [],
        currentLessonId: null,
        isLoading: false,
        error: null
    });

    // ===== SELECTORS (Computed Signals) =====
    readonly currentCourse = computed(() => this.state().currentCourse);
    readonly allEnrollments = computed(() => this.state().allEnrollments);
    readonly enrolledCourses = computed(() => this.state().allEnrollments);
    readonly isLoading = computed(() => this.state().isLoading);
    readonly error = computed(() => this.state().error);

    readonly currentLesson = computed(() => {
        const course = this.state().currentCourse;
        const lessonId = this.state().currentLessonId;
        if (!course || !lessonId) return null;

        for (const module of course.modules) {
            const lesson = module.lessons.find(l => l.lessonId === lessonId);
            if (lesson) return { ...lesson, moduleTitle: module.title, moduleId: module.moduleId };
        }
        return null;
    });

    readonly overallProgress = computed(() => {
        const course = this.state().currentCourse;
        if (!course) return 0;
        return course.overallProgress;
    });

    readonly completedLessonsCount = computed(() => {
        const course = this.state().currentCourse;
        if (!course) return 0;
        return course.modules.reduce(
            (total, mod) => total + mod.completedLessons, 0
        );
    });

    readonly totalLessonsCount = computed(() => {
        const course = this.state().currentCourse;
        if (!course) return 0;
        return course.modules.reduce(
            (total, mod) => total + mod.totalLessons, 0
        );
    });

    readonly nextLesson = computed(() => {
        const course = this.state().currentCourse;
        if (!course) return null;

        for (const module of course.modules) {
            const incompleteLesson = module.lessons.find(
                l => l.status !== 'completed'
            );
            if (incompleteLesson) {
                return {
                    lessonId: incompleteLesson.lessonId,
                    moduleId: module.moduleId,
                    moduleTitle: module.title
                };
            }
        }
        return null; // All lessons completed
    });

    readonly progressByModule = computed(() => {
        const course = this.state().currentCourse;
        if (!course) return [];

        return course.modules.map(mod => ({
            moduleId: mod.moduleId,
            title: mod.title,
            progress: mod.totalLessons > 0
                ? Math.round((mod.completedLessons / mod.totalLessons) * 100)
                : 0,
            completed: mod.completedLessons,
            total: mod.totalLessons
        }));
    });

    // ===== Debug logging in development =====
    constructor() {
        effect(() => {
            const currentLesson = this.currentLesson();
            if (currentLesson) {
                console.debug('[StudentProgressService] Current lesson:', currentLesson.lessonId, 'Progress:', currentLesson.progressPercent + '%');
            }
        });
    }

    // ===== ACTIONS (State Mutations) =====

    async loadCourseProgress(courseId: string): Promise<void> {
        this.patchState({ isLoading: true, error: null });

        try {
            const progress = await this.http
                .get<CourseProgress>(`${this.apiUrl}/courses/${courseId}`)
                .toPromise();

            this.patchState({
                currentCourse: progress ?? null,
                isLoading: false
            });
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to load progress',
                isLoading: false
            });
        }
    }

    async loadAllEnrollments(): Promise<void> {
        this.patchState({ isLoading: true, error: null });

        try {
            const enrollments = await this.http
                .get<CourseProgress[]>(`${this.apiUrl}/enrollments`)
                .toPromise();

            this.patchState({
                allEnrollments: enrollments ?? [],
                isLoading: false
            });
        } catch (err: any) {
            this.patchState({
                error: err.message || 'Failed to load enrollments',
                isLoading: false
            });
        }
    }

    // Alias for convenience
    loadEnrollments = this.loadAllEnrollments.bind(this);

    setCurrentLesson(lessonId: string): void {
        this.patchState({ currentLessonId: lessonId });
    }

    async updateLessonProgress(
        lessonId: string,
        progressPercent: number,
        additionalSeconds: number = 0
    ): Promise<void> {
        const course = this.state().currentCourse;
        if (!course) return;

        // Optimistic update
        const updatedModules = course.modules.map(mod => ({
            ...mod,
            lessons: mod.lessons.map(lesson => {
                if (lesson.lessonId !== lessonId) return lesson;

                const newProgress = Math.min(progressPercent, 100);
                const newStatus: LessonProgress['status'] =
                    newProgress >= 100 ? 'completed' :
                        newProgress > 0 ? 'in_progress' : 'not_started';

                return {
                    ...lesson,
                    progressPercent: newProgress,
                    status: newStatus,
                    timeSpentSeconds: lesson.timeSpentSeconds + additionalSeconds,
                    lastAccessedAt: new Date(),
                    completedAt: newStatus === 'completed' && !lesson.completedAt
                        ? new Date()
                        : lesson.completedAt
                };
            })
        }));

        // Recalculate module completion counts
        const modulesWithCounts = updatedModules.map(m => ({
            ...m,
            completedLessons: m.lessons.filter(l => l.status === 'completed').length
        }));

        // Recalculate overall progress
        const totalLessons = modulesWithCounts.reduce((t, m) => t + m.totalLessons, 0);
        const completedLessons = modulesWithCounts.reduce((t, m) => t + m.completedLessons, 0);
        const overallProgress = totalLessons > 0
            ? Math.round((completedLessons / totalLessons) * 100)
            : 0;

        // Update state immediately (optimistic)
        this.patchState({
            currentCourse: {
                ...course,
                modules: modulesWithCounts,
                overallProgress,
                completedAt: overallProgress >= 100 && !course.completedAt
                    ? new Date()
                    : course.completedAt
            }
        });

        // Sync with backend
        try {
            await this.http.patch(`${this.apiUrl}/lessons/${lessonId}`, {
                progressPercent,
                additionalSeconds
            }).toPromise();
        } catch (err) {
            console.error('[StudentProgressService] Failed to sync progress:', err);
            // Could implement retry logic or offline queue here
        }
    }

    async markLessonComplete(lessonId: string): Promise<void> {
        await this.updateLessonProgress(lessonId, 100);
    }

    async markLessonAsStarted(lessonId: string): Promise<void> {
        const currentLesson = this.currentLesson();
        if (currentLesson && currentLesson.status === 'not_started') {
            await this.updateLessonProgress(lessonId, 1);
        }
    }

    async enrollInCourse(courseId: string): Promise<boolean> {
        try {
            await this.http.post(`${this.apiUrl}/enroll/${courseId}`, {}).toPromise();
            return true;
        } catch (err: any) {
            // 400 means already enrolled, which is fine
            if (err.status === 400) {
                return true;
            }
            console.error('[StudentProgressService] Failed to enroll:', err);
            return false;
        }
    }

    clearError(): void {
        this.patchState({ error: null });
    }

    reset(): void {
        this.patchState({
            currentCourse: null,
            allEnrollments: [],
            currentLessonId: null,
            isLoading: false,
            error: null
        });
    }

    // ===== HELPER =====
    private patchState(partial: Partial<ProgressState>): void {
        this.state.update(current => ({ ...current, ...partial }));
    }
}
