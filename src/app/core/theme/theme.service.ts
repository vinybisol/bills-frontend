import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';

/** Theme chosen by the user. `system` follows the OS `prefers-color-scheme`. */
export type ThemePreference = 'light' | 'dark' | 'system';

/** Theme actually applied to the document. */
export type AppliedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme-preference';

const THEME_COLORS: Record<AppliedTheme, string> = {
  light: '#0f766e',
  dark: '#111827',
};

const DARK_QUERY = '(prefers-color-scheme: dark)';

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

/**
 * Manages the light/dark theme. Persists the user's preference in localStorage
 * and reflects the applied theme as `data-theme` on <html> (consumed by the
 * CSS variables in `styles.scss`) and in the `theme-color` meta tag.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly window = this.document.defaultView;
  private readonly mediaQuery = this.window?.matchMedia?.(DARK_QUERY) ?? null;

  private readonly systemPrefersDark = signal(this.mediaQuery?.matches ?? false);
  private readonly preferenceSignal = signal<ThemePreference>(this.readStoredPreference());

  readonly preference = this.preferenceSignal.asReadonly();

  readonly appliedTheme = computed<AppliedTheme>(() => {
    const preference = this.preferenceSignal();
    if (preference === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return preference;
  });

  constructor() {
    this.mediaQuery?.addEventListener?.('change', (event) =>
      this.systemPrefersDark.set(event.matches),
    );
    effect(() => this.applyTheme(this.appliedTheme()));
  }

  setPreference(preference: ThemePreference): void {
    this.preferenceSignal.set(preference);
    try {
      this.window?.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Storage may be unavailable (private mode); the choice still applies for this session.
    }
  }

  private readStoredPreference(): ThemePreference {
    try {
      const stored = this.window?.localStorage.getItem(THEME_STORAGE_KEY);
      return isThemePreference(stored) ? stored : 'system';
    } catch {
      return 'system';
    }
  }

  private applyTheme(theme: AppliedTheme): void {
    this.document.documentElement.setAttribute('data-theme', theme);
    this.document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme]);
  }
}
