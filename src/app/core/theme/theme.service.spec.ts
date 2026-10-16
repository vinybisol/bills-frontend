import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  let systemDark: boolean;
  let changeListener: ((event: { matches: boolean }) => void) | undefined;
  let meta: HTMLMetaElement;

  function createService(): ThemeService {
    const service = TestBed.inject(ThemeService);
    TestBed.tick();
    return service;
  }

  beforeEach(() => {
    systemDark = false;
    changeListener = undefined;
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn(() => ({
        matches: systemDark,
        addEventListener: (_: string, cb: (event: { matches: boolean }) => void) =>
          (changeListener = cb),
      })),
    });
  });

  afterEach(() => {
    meta.remove();
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it('defaults to the system preference when nothing is stored', () => {
    systemDark = true;
    const service = createService();
    expect(service.preference()).toBe('system');
    expect(service.appliedTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('follows OS changes while the preference is "system"', () => {
    const service = createService();
    expect(service.appliedTheme()).toBe('light');

    changeListener?.({ matches: true });
    TestBed.tick();

    expect(service.appliedTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('restores a stored preference and ignores the OS setting', () => {
    systemDark = true;
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const service = createService();
    expect(service.preference()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('falls back to "system" when the stored value is invalid', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    expect(createService().preference()).toBe('system');
  });

  it('setPreference persists the choice and applies it to the document and theme-color', () => {
    const service = createService();
    service.setPreference('dark');
    TestBed.tick();

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(meta.getAttribute('content')).toBe('#111827');

    service.setPreference('light');
    TestBed.tick();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(meta.getAttribute('content')).toBe('#0f766e');
  });

  it('works without matchMedia support (assumes light)', () => {
    delete (window as { matchMedia?: unknown }).matchMedia;
    const service = createService();
    expect(service.appliedTheme()).toBe('light');
  });
});
