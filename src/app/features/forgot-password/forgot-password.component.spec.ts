import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ForgotPasswordComponent } from './forgot-password.component';
import { AuthService } from '../../core/auth/auth.service';

describe('ForgotPasswordComponent', () => {
  let authMock: { sendPasswordReset: ReturnType<typeof vi.fn> };

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [ForgotPasswordComponent],
      providers: [{ provide: AuthService, useValue: authMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(ForgotPasswordComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    authMock = { sendPasswordReset: vi.fn(() => Promise.resolve()) };
  });

  it('does not send when the email is invalid', async () => {
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'not-an-email' });

    await component.submit();

    expect(authMock.sendPasswordReset).not.toHaveBeenCalled();
    expect(component.sent()).toBe(false);
  });

  it('sends the reset email and shows the confirmation', async () => {
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'a@b.com' });

    await component.submit();

    expect(authMock.sendPasswordReset).toHaveBeenCalledWith('a@b.com');
    expect(component.sent()).toBe(true);
    expect(component.error()).toBeNull();
  });

  it('treats user-not-found as success to avoid email enumeration', async () => {
    authMock.sendPasswordReset = vi.fn(() => Promise.reject({ code: 'auth/user-not-found' }));
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'ghost@b.com' });

    await component.submit();

    expect(component.sent()).toBe(true);
    expect(component.error()).toBeNull();
  });

  it('shows an error message on other failures', async () => {
    authMock.sendPasswordReset = vi.fn(() => Promise.reject({ code: 'auth/too-many-requests' }));
    const component = createComponent().componentInstance;
    component.form.setValue({ email: 'a@b.com' });

    await component.submit();

    expect(component.sent()).toBe(false);
    expect(component.error()).toBe('Muitas tentativas. Tente novamente em alguns minutos.');
  });
});
