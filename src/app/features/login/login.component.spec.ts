import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/auth/auth.service';

describe('LoginComponent', () => {
  let authMock: { signIn: ReturnType<typeof vi.fn> };
  let navigateSpy: ReturnType<typeof vi.fn>;

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [{ provide: AuthService, useValue: authMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(LoginComponent);
    const router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true) as never;
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    authMock = { signIn: vi.fn(() => Promise.resolve()) };
  });

  it('does not sign in when the form is invalid', async () => {
    const component = createComponent().componentInstance;
    await component.submit();
    expect(authMock.signIn).not.toHaveBeenCalled();
  });

  it('signs in and navigates to the dashboard on a valid submit', async () => {
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'a@b.com', password: 'secret1' });

    await component.submit();

    expect(authMock.signIn).toHaveBeenCalledWith('a@b.com', 'secret1');
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
    expect(component.error()).toBeNull();
  });

  it('shows a mapped error message when sign in fails', async () => {
    authMock.signIn = vi.fn(() => Promise.reject({ code: 'auth/invalid-credential' }));
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'a@b.com', password: 'secret1' });

    await component.submit();

    expect(component.error()).toBe('E-mail ou senha inválidos.');
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
