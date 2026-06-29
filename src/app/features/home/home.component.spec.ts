import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HomeComponent } from './home.component';
import { ApiService } from '../../core/api/api.service';
import { AuthService } from '../../core/auth/auth.service';

describe('HomeComponent', () => {
  let apiMock: { getMe: ReturnType<typeof vi.fn> };
  let authMock: { signOut: ReturnType<typeof vi.fn> };
  let navigateSpy: ReturnType<typeof vi.fn>;

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: ApiService, useValue: apiMock },
        { provide: AuthService, useValue: authMock },
        provideRouter([]),
      ],
    });
    const fixture = TestBed.createComponent(HomeComponent);
    const router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true) as never;
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    apiMock = { getMe: vi.fn(() => of({ id: 'u1', name: 'Vini', email: 'v@b.com' })) };
    authMock = { signOut: vi.fn(() => Promise.resolve()) };
  });

  it('shows the user name returned by /me', () => {
    const component = createComponent().componentInstance;
    expect(component.displayName()).toBe('Vini');
    expect(component.loading()).toBe(false);
  });

  it('falls back to email when /me has no name', () => {
    apiMock.getMe = vi.fn(() => of({ id: 'u1', email: 'v@b.com' }));
    const component = createComponent().componentInstance;
    expect(component.displayName()).toBe('v@b.com');
  });

  it('shows an error when /me fails', () => {
    apiMock.getMe = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent().componentInstance;
    expect(component.error()).toBe('Falha ao carregar seu perfil.');
    expect(component.loading()).toBe(false);
  });

  it('logout signs out and returns to /login', async () => {
    const component = createComponent().componentInstance;
    await component.logout();
    expect(authMock.signOut).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
