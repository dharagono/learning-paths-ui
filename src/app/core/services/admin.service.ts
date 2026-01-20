import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuditLog {
    id: number;
    action: string;
    entityType: string;
    entityId: string;
    userId: string;
    createdAt: string; // Mapped from Timestamp
    ipAddress: string;
    userAgent: string;
    details: string; // Mapped from NewValues
}

export interface AuditLogResponse {
    items: AuditLog[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/api/admin`;

    getAuditLogs(
        page: number = 1,
        pageSize: number = 20,
        entityType?: string,
        action?: string,
        fromDate?: string,
        toDate?: string,
        userId?: string
    ): Observable<AuditLogResponse> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('pageSize', pageSize.toString());

        if (entityType) params = params.set('entityType', entityType);
        if (action) params = params.set('action', action);
        if (fromDate) params = params.set('fromDate', fromDate);
        if (toDate) params = params.set('toDate', toDate);
        if (userId) params = params.set('userId', userId);

        return this.http.get<AuditLogResponse>(`${this.apiUrl}/audit-logs`, { params });
    }

    getAuditActions(): Observable<string[]> {
        return this.http.get<string[]>(`${this.apiUrl}/audit-logs/actions`);
    }

    getAuditEntityTypes(): Observable<string[]> {
        return this.http.get<string[]>(`${this.apiUrl}/audit-logs/entity-types`);
    }

    getEnrollments(
        page: number = 1,
        pageSize: number = 20,
        search?: string,
        courseId?: string,
        status?: number
    ): Observable<PagedResponse<AdminEnrollment>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('pageSize', pageSize.toString());

        if (search) params = params.set('search', search);
        if (courseId) params = params.set('courseId', courseId);
        if (status !== undefined) params = params.set('status', status.toString());

        return this.http.get<PagedResponse<AdminEnrollment>>(`${this.apiUrl}/enrollments`, { params });
    }

    getCertificates(
        page: number = 1,
        pageSize: number = 20,
        search?: string
    ): Observable<PagedResponse<AdminCertificate>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('pageSize', pageSize.toString());

        if (search) params = params.set('search', search);

        return this.http.get<PagedResponse<AdminCertificate>>(`${environment.apiUrl}/api/certificates/all`, { params });
    }
}

export interface PagedResponse<T> {
    items: T[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface AdminEnrollment {
    id: string;
    userId: string;
    employeeNumber: string;
    userName: string;
    userEmail: string;
    courseId: string;
    courseTitle: string;
    status: number; // 0: Active, 1: Completed, 2: Dropped
    enrolledAt: string;
    completedAt?: string;
    progressPercentage: number;
}

export interface AdminCertificate {
    id: string;
    courseId: string;
    courseTitle: string;
    certificateNumber: string;
    issuedAt: string;
    score?: number;
}
