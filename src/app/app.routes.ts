import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    // Public routes (no layout)
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
    },

    // Authenticated routes (with MainLayout)
    {
        path: '',
        loadComponent: () => import('./shared/layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
        canActivate: [authGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
            },

            // Student routes
            {
                path: 'courses',
                children: [
                    {
                        path: '',
                        loadComponent: () => import('./features/courses/course-list/course-list.component').then(m => m.CourseListComponent)
                    },
                    {
                        path: ':courseId',
                        loadComponent: () => import('./features/courses/course-detail/course-detail.component').then(m => m.CourseDetailComponent)
                    },
                    {
                        path: ':courseId/lessons/:lessonId',
                        loadComponent: () => import('./features/courses/lesson-viewer/lesson-viewer.component').then(m => m.LessonViewerComponent)
                    }
                ]
            },
            {
                path: 'my-progress',
                loadComponent: () => import('./features/student/my-progress/my-progress.component').then(m => m.MyProgressComponent)
            },
            {
                path: 'my-certificates',
                loadComponent: () => import('./features/student/my-certificates/my-certificates.component').then(m => m.MyCertificatesComponent)
            },
            {
                path: 'exams',
                children: [
                    {
                        path: ':examId/take',
                        loadComponent: () => import('./features/exams/exam-take/exam-take.component').then(m => m.ExamTakeComponent)
                    },
                    {
                        path: ':examId/results/:attemptId',
                        loadComponent: () => import('./features/exams/exam-results/exam-results.component').then(m => m.ExamResultsComponent)
                    }
                ]
            },

            // Instructor routes
            {
                path: 'instructor',
                canActivate: [roleGuard],
                data: { roles: ['Instructor', 'Admin'] },
                children: [
                    {
                        path: 'courses',
                        loadComponent: () => import('./features/instructor/courses/instructor-courses.component').then(m => m.InstructorCoursesComponent)
                    },
                    {
                        path: 'courses/new',
                        loadComponent: () => import('./features/instructor/course-editor/course-editor.component').then(m => m.CourseEditorComponent)
                    },
                    {
                        path: 'courses/:courseId/edit',
                        loadComponent: () => import('./features/instructor/course-editor/course-editor.component').then(m => m.CourseEditorComponent)
                    },
                    {
                        path: 'students',
                        loadComponent: () => import('./features/instructor/student-progress/student-progress-view.component').then(m => m.StudentProgressViewComponent)
                    },
                    {
                        path: 'exam-results',
                        loadComponent: () => import('./features/instructor/exam-results/instructor-exam-results.component').then(m => m.InstructorExamResultsComponent)
                    },
                    {
                        path: 'lessons/:lessonId/builder',
                        loadComponent: () => import('./features/instructor/lesson-builder/lesson-builder.component').then(m => m.LessonBuilderComponent)
                    },
                    {
                        path: 'exams/:examId/builder',
                        loadComponent: () => import('./features/instructor/exam-builder/exam-builder.component').then(m => m.ExamBuilderComponent)
                    }
                ]
            },

            // Admin routes
            {
                path: 'admin',
                canActivate: [roleGuard],
                data: { roles: ['Admin'] },
                children: [
                    {
                        path: 'users',
                        loadComponent: () => import('./features/admin/users/user-list.component').then(m => m.UserListComponent)
                    },
                    {
                        path: 'users/create',
                        loadComponent: () => import('./features/admin/users/create-user.component').then(m => m.CreateUserComponent)
                    },
                    {
                        path: 'users/:userId',
                        loadComponent: () => import('./features/admin/users/user-detail.component').then(m => m.UserDetailComponent)
                    },
                    {
                        path: 'courses',
                        loadComponent: () => import('./features/admin/courses/admin-course-list.component').then(m => m.AdminCourseListComponent)
                    },
                    {
                        path: 'enrollments',
                        loadComponent: () => import('./features/admin/enrollments/enrollment-list.component').then(m => m.EnrollmentListComponent)
                    },
                    {
                        path: 'certificates',
                        loadComponent: () => import('./features/admin/certificates/certificate-list.component').then(m => m.CertificateListComponent)
                    },
                    {
                        path: 'audit-logs',
                        loadComponent: () => import('./features/admin/audit/audit-log-list.component').then(m => m.AuditLogListComponent)
                    },
                    {
                        path: 'settings',
                        loadComponent: () => import('./features/admin/settings/system-settings.component').then(m => m.SystemSettingsComponent)
                    }
                ]
            },

            // Profile
            {
                path: 'profile',
                loadComponent: () => import('./features/profile/profile-settings.component').then(m => m.ProfileSettingsComponent)
            }
        ]
    },

    // Fallback
    {
        path: '**',
        redirectTo: 'dashboard'
    }
];
