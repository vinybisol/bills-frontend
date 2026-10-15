import { InjectionToken } from '@angular/core';
import { initializeApp, getApps } from 'firebase/app';
import { type Auth, getAuth } from 'firebase/auth';
import { environment } from '../../../environments/environment';

/**
 * DI token for the Firebase Auth instance. Provided lazily via factory so the
 * Firebase app is initialized only once (guarded by getApps()). In tests, override
 * this token with a fake Auth — the factory never runs.
 */
export const FIREBASE_AUTH = new InjectionToken<Auth>('FIREBASE_AUTH', {
  providedIn: 'root',
  factory: () => {
    const app = getApps().length ? getApps()[0] : initializeApp(environment.firebase);
    return getAuth(app);
  },
});
