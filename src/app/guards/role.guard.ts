// src/app/guards/role.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const currentUser = auth.getCurrentUser();

  // Not logged in → send to login and remember where to come back
  if (!currentUser) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  const requiredRoles = route.data?.['roles'] as string[] | undefined;

  // Logged in but missing role → send to dashboard
  if (requiredRoles?.length && !requiredRoles.includes(currentUser.role.toLowerCase())) {
    return router.createUrlTree(['/dashboard']);
  }

  // All good
  return true;
};
