import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isAuthenticated()) {
        return true;
    }

    // Store the attempted URL for redirecting after login
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
};

export const roleGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const requiredRoles = route.data['roles'] as string[] | undefined;

    if (!requiredRoles || requiredRoles.length === 0) {
        return true;
    }

    const userRoles = authService.roles();
    const hasRole = requiredRoles.some(role => userRoles.includes(role));

    if (hasRole) {
        return true;
    }

    // Redirect to unauthorized page or dashboard
    router.navigate(['/dashboard']);
    return false;
};
