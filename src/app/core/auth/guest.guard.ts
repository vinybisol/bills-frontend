import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Guards the public auth screens (landing, login, register, forgot-password).
 * Waits for the initial Firebase auth state, then sends already-signed-in users
 * to /dashboard so they don't land back on the login flow.
 */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.ready();
  return auth.isLoggedIn() ? router.createUrlTree(['/dashboard']) : true;
};
