import { type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { API_V1_BASE_URL } from './api-base-url';

/**
 * Attaches the Firebase ID token as a Bearer header, but only to requests aimed
 * at this app's API ({@link API_V1_BASE_URL}). Requests to any other origin
 * (e.g. third-party services) are forwarded untouched, without ever reading the
 * Firebase ID token, so the token is never leaked to a non-API destination.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_V1_BASE_URL)) {
    return next(req);
  }

  const auth = inject(AuthService);

  return from(auth.getIdToken()).pipe(
    switchMap((token) =>
      next(
        token
          ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
          : req,
      ),
    ),
  );
};
