// src/app/guards/role.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Check if user is authenticated first
  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  const currentUser = auth.getCurrentUser();

  // Not logged in → send to login and remember where to come back
  if (!currentUser) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  const requiredRoles = route.data?.['roles'] as string[] | undefined;

  // Logged in but missing role → send to login (instead of dashboard)
  if (requiredRoles?.length) {
    const userRole = currentUser.role?.roleName.toLowerCase().replace("role_","");
    
    if (!userRole) {
      console.warn('User has no role assigned');
      return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url, error: 'no_role' } });
    }

    // Check if user has any of the required roles
    const hasRequiredRole = requiredRoles.some(requiredRole => 
      userRole.toLowerCase() === requiredRole.toLowerCase()
    );

    if (!hasRequiredRole) {
      console.warn(`Access denied. Required: ${requiredRoles.join(', ')}, User has: ${userRole}`);
      return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url, error: 'insufficient_permissions' } });
    }
  }

  // All good
  return true;
};