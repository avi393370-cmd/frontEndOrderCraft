// src/app/guards/role.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Get current user - authGuard already ensured authentication
  const currentUser = auth.getCurrentUser();

  // This should not happen if authGuard ran first, but as safety check
  if (!currentUser) {
    console.error('RoleGuard: User should be authenticated at this point');
    return router.createUrlTree(['/access-denied']);
  }

  const requiredRoles = route.data?.['roles'] as string[] | undefined;

  // If no roles specified, allow access
  if (!requiredRoles?.length) {
    return true;
  }

  const userRole = currentUser.role?.roleName.toLowerCase().replace("role_", "");
  
  if (!userRole) {
    console.warn('User has no role assigned');
    return router.createUrlTree(['/access-denied']);
  }

  // Check if user has any of the required roles
  const hasRequiredRole = requiredRoles.some(requiredRole => 
    userRole.toLowerCase() === requiredRole.toLowerCase()
  );

  if (!hasRequiredRole) {
    console.warn(`Access denied. Required: ${requiredRoles.join(', ')}, User has: ${userRole}`);
    return router.createUrlTree(['/access-denied']);
  }

  return true;
};