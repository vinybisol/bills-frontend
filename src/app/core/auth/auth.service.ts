import { Injectable, computed, inject, signal } from '@angular/core';
import {
  type User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { FIREBASE_AUTH } from '../firebase/firebase.tokens';

/**
 * Wraps Firebase email/password auth and exposes the auth state as signals.
 * The API token (Firebase ID token) is read on demand by the HTTP interceptor.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(FIREBASE_AUTH);

  private readonly currentUser = signal<User | null>(this.auth.currentUser);

  /** Reactive current user (null when signed out). */
  readonly user = this.currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  constructor() {
    onAuthStateChanged(this.auth, (user) => this.currentUser.set(user));
  }

  async signIn(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  /**
   * Creates a new account with email/password, sets the display name on the
   * Firebase profile and signs the user in.
   *
   * The display name is what the backend reads from the token's `name` claim to
   * persist `app_user.name`. After {@link updateProfile} we force a token refresh
   * so the next API call (which just-in-time provisions the user) already carries
   * the `name` claim — the cached token issued by `createUser...` does not.
   */
  async register(name: string, email: string, password: string): Promise<void> {
    const credential = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    await credential.user.getIdToken(true);
  }

  /** Sends a password-reset email via Firebase. */
  sendPasswordReset(email: string): Promise<void> {
    return sendPasswordResetEmail(this.auth, email);
  }

  signOut(): Promise<void> {
    return signOut(this.auth);
  }

  /** Resolves once the initial auth state has been determined. */
  ready(): Promise<void> {
    return this.auth.authStateReady();
  }

  /** Current Firebase ID token, or null when signed out. */
  getIdToken(): Promise<string | null> {
    const user = this.auth.currentUser;
    return user ? user.getIdToken() : Promise.resolve(null);
  }
}
