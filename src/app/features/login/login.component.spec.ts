import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/auth/auth.service';

describe('LoginComponent', () => {
  let authMock: { signIn: ReturnType<typeof vi.fn> };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authMock },
        { provide: Router, useValue: routerMock },
      ],
    });
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    authMock = { signIn: vi.fn(() => Promise.resolve()) };
    routerMock = { navigate: vi.fn(() => Promise.resolve(true)) };
  });

  it('does not sign in when the form is invalid', async () => {
    const component = createComponent().componentInstance;
    await component.submit();
    expect(authMock.signIn).not.toHaveBeenCalled();
  });

  it('signs in and navigates home on a valid submit', async () => {
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'a@b.com', password: 'secret1' });

    await component.submit();

    expect(authMock.signIn).toHaveBeenCalledWith('a@b.com', 'secret1');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/home']);
    expect(component.error()).toBeNull();
  });

  it('shows an error message when sign in fails', async () => {
    authMock.signIn = vi.fn(() => Promise.reject(new Error('bad creds')));
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'a@b.com', password: 'secret1' });

    await component.submit();

    expect(component.error()).toBe('E-mail ou senha inválidos.');
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
});
