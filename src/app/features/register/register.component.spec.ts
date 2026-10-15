import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../core/auth/auth.service';

describe('RegisterComponent', () => {
  let authMock: { register: ReturnType<typeof vi.fn> };
  let navigateSpy: ReturnType<typeof vi.fn>;

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [{ provide: AuthService, useValue: authMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(RegisterComponent);
    const router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true) as never;
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    authMock = { register: vi.fn(() => Promise.resolve()) };
  });

  it('does not register when passwords do not match', async () => {
    const component = createComponent().componentInstance;
    component.form.setValue({
      name: 'Ana',
      email: 'a@b.com',
      password: 'secret1',
      confirm: 'other1',
    });

    await component.submit();

    expect(component.form.errors?.['mismatch']).toBe(true);
    expect(authMock.register).not.toHaveBeenCalled();
  });

  it('does not register when the name is missing', async () => {
    const component = createComponent().componentInstance;
    component.form.setValue({ name: '', email: 'a@b.com', password: 'secret1', confirm: 'secret1' });

    await component.submit();

    expect(component.form.invalid).toBe(true);
    expect(authMock.register).not.toHaveBeenCalled();
  });

  it('registers with the trimmed name and navigates to the dashboard on a valid submit', async () => {
    const component = createComponent().componentInstance;
    component.form.setValue({
      name: '  Ana  ',
      email: 'a@b.com',
      password: 'secret1',
      confirm: 'secret1',
    });

    await component.submit();

    expect(authMock.register).toHaveBeenCalledWith('Ana', 'a@b.com', 'secret1');
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
    expect(component.error()).toBeNull();
  });

  it('maps a Firebase error to a friendly message', async () => {
    authMock.register = vi.fn(() => Promise.reject({ code: 'auth/email-already-in-use' }));
    const component = createComponent().componentInstance;
    component.form.setValue({
      name: 'Ana',
      email: 'a@b.com',
      password: 'secret1',
      confirm: 'secret1',
    });

    await component.submit();

    expect(component.error()).toBe('Este e-mail já está em uso.');
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
