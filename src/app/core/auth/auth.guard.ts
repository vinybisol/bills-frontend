import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Protects routes that require an authenticated user. Waits for the initial
 * Firebase auth state before deciding, then redirects to /login when signed out.
 */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.ready();
  return auth.isLoggedIn() ? true : router.createUrlTree(['/login']);
};
