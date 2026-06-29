import { TestBed } from '@angular/core/testing';
import type { Auth, User } from 'firebase/auth';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { AuthService } from './auth.service';
import { FIREBASE_AUTH } from '../firebase/firebase.tokens';

const newUser = { getIdToken: vi.fn(() => Promise.resolve('fresh-token')) };

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(),
  onAuthStateChanged: vi.fn(),
  signInWithEmailAndPassword: vi.fn(() => Promise.resolve({})),
  createUserWithEmailAndPassword: vi.fn(() => Promise.resolve({ user: newUser })),
  updateProfile: vi.fn(() => Promise.resolve()),
  sendPasswordResetEmail: vi.fn(() => Promise.resolve()),
  signOut: vi.fn(() => Promise.resolve()),
}));

function makeFakeAuth(overrides: Partial<Auth> = {}): Auth {
  return {
    currentUser: null,
    authStateReady: vi.fn(() => Promise.resolve()),
    ...overrides,
  } as unknown as Auth;
}

function createService(auth: Auth): AuthService {
  TestBed.configureTestingModule({
    providers: [{ provide: FIREBASE_AUTH, useValue: auth }],
  });
  return TestBed.inject(AuthService);
}

describe('AuthService', () => {
  let fakeAuth: Auth;

  beforeEach(() => {
    vi.clearAllMocks();
    fakeAuth = makeFakeAuth();
  });

  it('registers an auth-state listener on creation', () => {
    createService(fakeAuth);
    expect(onAuthStateChanged).toHaveBeenCalledWith(fakeAuth, expect.any(Function));
  });

  it('becomes logged in when the auth state emits a user', () => {
    const service = createService(fakeAuth);
    expect(service.isLoggedIn()).toBe(false);

    const callback = (onAuthStateChanged as unknown as { mock: { calls: unknown[][] } }).mock
      .calls[0][1] as (user: User | null) => void;
    callback({ uid: 'abc' } as User);

    expect(service.isLoggedIn()).toBe(true);
    expect(service.user()?.uid).toBe('abc');
  });

  it('signIn delegates to Firebase with the credentials', async () => {
    const service = createService(fakeAuth);
    await service.signIn('a@b.com', 'secret');
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(fakeAuth, 'a@b.com', 'secret');
  });

  it('register creates the account, sets the display name and refreshes the token', async () => {
    const service = createService(fakeAuth);
    await service.register('Ana Silva', 'new@b.com', 'secret1');
    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(fakeAuth, 'new@b.com', 'secret1');
    expect(updateProfile).toHaveBeenCalledWith(newUser, { displayName: 'Ana Silva' });
    expect(newUser.getIdToken).toHaveBeenCalledWith(true);
  });

  it('sendPasswordReset delegates to Firebase with the email', async () => {
    const service = createService(fakeAuth);
    await service.sendPasswordReset('a@b.com');
    expect(sendPasswordResetEmail).toHaveBeenCalledWith(fakeAuth, 'a@b.com');
  });

  it('signOut delegates to Firebase', async () => {
    const service = createService(fakeAuth);
    await service.signOut();
    expect(signOut).toHaveBeenCalledWith(fakeAuth);
  });

  it('getIdToken returns null when signed out', async () => {
    const service = createService(fakeAuth);
    expect(await service.getIdToken()).toBeNull();
  });

  it('getIdToken returns the token when signed in', async () => {
    const user = { getIdToken: vi.fn(() => Promise.resolve('tok-123')) };
    const service = createService(makeFakeAuth({ currentUser: user as unknown as User }));
    expect(await service.getIdToken()).toBe('tok-123');
  });

  it('ready delegates to authStateReady', async () => {
    const service = createService(fakeAuth);
    await service.ready();
    expect(fakeAuth.authStateReady).toHaveBeenCalled();
  });
});
