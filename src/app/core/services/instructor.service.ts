import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LessonBlock } from '../models/lesson-block.model';

export interface Lesson {
    id: string;
    title: string;
    content?: string;
    contentBlocks?: string; // JSON string
    estimatedMinutes: number;
    videoUrl?: string;
    blocks?: LessonBlock[]; // Parsed blocks
}

@Injectable({
    providedIn: 'root'
})
export class InstructorService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/instructor`;

    // Course
    createCourse(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/courses`, data);
    }

    updateCourse(id: string, data: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/courses/${id}`, data);
    }

    getCourse(id: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/courses/${id}`);
    }

    // Module
    createModule(courseId: string, data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/courses/${courseId}/modules`, data);
    }

    updateModule(moduleId: string, data: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/modules/${moduleId}`, data);
    }

    // Lesson
    createLesson(moduleId: string, data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/modules/${moduleId}/lessons`, data);
    }

    getLesson(lessonId: string): Observable<Lesson> {
        return this.http.get<Lesson>(`${this.apiUrl}/lessons/${lessonId}`);
    }

    updateLesson(lessonId: string, data: { title: string, content?: string, contentBlocks?: string, estimatedMinutes?: number }): Observable<any> {
        return this.http.put(`${this.apiUrl}/lessons/${lessonId}`, data);
    }

    updateLessonDetails(lessonId: string, data: { title: string, estimatedMinutes?: number }): Observable<any> {
        return this.http.put(`${this.apiUrl}/lessons/${lessonId}/details`, data);
    }

    deleteLesson(lessonId: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/lessons/${lessonId}`);
    }

    deleteModule(moduleId: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/modules/${moduleId}`);
    }

    // Exam
    createExam(moduleId: string, data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/modules/${moduleId}/exam`, data);
    }

    updateExam(examId: string, data: any): Observable<any> {
        return this.http.put(`${this.apiUrl}/exams/${examId}`, data);
    }

    deleteExam(examId: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/exams/${examId}`);
    }

    getExam(examId: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/exams/${examId}`);
    }

    // Questions
    addQuestion(examId: string, data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/exams/${examId}/questions`, data);
    }

    deleteQuestion(questionId: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/questions/${questionId}`);
    }

    // Helper to parse blocks
    parseBlocks(json: string | undefined): LessonBlock[] {
        if (!json) return [];
        try {
            return JSON.parse(json);
        } catch (e) {
            console.error('Failed to parse blocks', e);
            return [];
        }
    }

    // Helper to serialize blocks
    serializeBlocks(blocks: LessonBlock[]): string {
        return JSON.stringify(blocks);
    }
}
