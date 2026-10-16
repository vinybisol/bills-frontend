import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SettingsMenuComponent } from './settings-menu.component';
import { AuthService } from '../../core/auth/auth.service';

describe('SettingsMenuComponent', () => {
  let authMock: { signOut: ReturnType<typeof vi.fn> };
  let navigateSpy: ReturnType<typeof vi.fn>;

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [SettingsMenuComponent],
      providers: [{ provide: AuthService, useValue: authMock }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(SettingsMenuComponent);
    const router = TestBed.inject(Router);
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true) as never;
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    authMock = { signOut: vi.fn(() => Promise.resolve()) };
  });

  it('lists the registries and sharing as links to their /settings/* routes', () => {
    const fixture = createComponent();
    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a.menu-item'),
    ).map((el) => el.textContent);
    expect(links).toEqual(['Categorias', 'Pessoas', 'Receitas', 'Contas', 'Compartilhamento']);

    const component = fixture.componentInstance;
    expect(component.items.map((i) => i.link)).toEqual([
      '/settings/categories',
      '/settings/people',
      '/settings/incomes',
      '/settings/bills',
      '/settings/receivables/shared',
    ]);
  });

  it('logout signs out and returns to /login', async () => {
    const component = createComponent().componentInstance;
    await component.logout();
    expect(authMock.signOut).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
