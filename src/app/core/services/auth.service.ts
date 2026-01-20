import { Injectable, inject, signal, computed } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    roles: string[];
    preferredLanguageId: number;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isLoading: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private apiUrl = `${environment.apiUrl}/api/auth`;

    // State
    private state = signal<AuthState>({
        user: null,
        accessToken: null,
        isLoading: false
    });

    // Selectors
    readonly user = computed(() => this.state().user);
    readonly isAuthenticated = computed(() => !!this.state().accessToken);
    readonly isLoading = computed(() => this.state().isLoading);
    readonly roles = computed(() => this.state().user?.roles ?? []);

    readonly isAdmin = computed(() => this.roles().includes('Admin'));
    readonly isInstructor = computed(() => this.roles().includes('Instructor') || this.isAdmin());
    readonly isStudent = computed(() => this.roles().includes('Student'));

    constructor() {
        this.loadFromStorage();
    }

    private loadFromStorage(): void {
        const token = localStorage.getItem('accessToken');
        const userJson = localStorage.getItem('user');

        if (token && userJson) {
            try {
                const user = JSON.parse(userJson) as User;
                this.state.set({
                    user,
                    accessToken: token,
                    isLoading: false
                });
            } catch {
                this.clearStorage();
            }
        }
    }

    async login(credentials: LoginRequest): Promise<boolean> {
        this.state.update(s => ({ ...s, isLoading: true }));

        try {
            const response = await this.http
                .post<AuthResponse>(`${this.apiUrl}/login`, credentials)
                .toPromise();

            if (response) {
                this.setSession(response);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Login failed:', error);
            this.state.update(s => ({ ...s, isLoading: false }));
            return false;
        }
    }

    async register(data: { email: string; password: string; firstName: string; lastName: string }): Promise<boolean> {
        this.state.update(s => ({ ...s, isLoading: true }));

        try {
            const response = await this.http
                .post<AuthResponse>(`${this.apiUrl}/register`, data)
                .toPromise();

            if (response) {
                this.setSession(response);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Registration failed:', error);
            this.state.update(s => ({ ...s, isLoading: false }));
            return false;
        }
    }

    logout(): void {
        this.clearStorage();
        this.state.set({
            user: null,
            accessToken: null,
            isLoading: false
        });
        this.router.navigate(['/login']);
    }

    getAccessToken(): string | null {
        return this.state().accessToken;
    }

    async refreshToken(): Promise<boolean> {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) return false;

        try {
            const response = await this.http
                .post<AuthResponse>(`${this.apiUrl}/refresh`, { refreshToken })
                .toPromise();

            if (response) {
                this.setSession(response);
                return true;
            }
            return false;
        } catch {
            this.logout();
            return false;
        }
    }

    private setSession(response: AuthResponse): void {
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));

        this.state.set({
            user: response.user,
            accessToken: response.accessToken,
            isLoading: false
        });
    }

    private clearStorage(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    }
}
