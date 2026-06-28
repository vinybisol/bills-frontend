import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HomeComponent } from './home.component';
import { ApiService } from '../../core/api/api.service';
import { AuthService } from '../../core/auth/auth.service';

describe('HomeComponent', () => {
  let apiMock: { getHealth: ReturnType<typeof vi.fn> };
  let authMock: { signOut: ReturnType<typeof vi.fn> };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: ApiService, useValue: apiMock },
        { provide: AuthService, useValue: authMock },
        { provide: Router, useValue: routerMock },
      ],
    });
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    apiMock = { getHealth: vi.fn(() => of({ app_user: { id: 'user-42' } })) };
    authMock = { signOut: vi.fn(() => Promise.resolve()) };
    routerMock = { navigate: vi.fn(() => Promise.resolve(true)) };
  });

  it('shows app_user.id returned by /health', () => {
    const component = createComponent().componentInstance;
    expect(component.appUserId()).toBe('user-42');
    expect(component.loading()).toBe(false);
  });

  it('shows an error when /health fails', () => {
    apiMock.getHealth = vi.fn(() => throwError(() => new Error('boom')));
    const component = createComponent().componentInstance;
    expect(component.error()).toBe('Falha ao consultar /health.');
    expect(component.loading()).toBe(false);
  });

  it('logout signs out and returns to /login', async () => {
    const component = createComponent().componentInstance;
    await component.logout();
    expect(authMock.signOut).toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  });
});
