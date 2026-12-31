import { isValidEnvironment, startApplication } from './bootstrap';
import type { AppEnvironment } from '../../../environments/environment.types';

function validEnvironment(): AppEnvironment {
  return {
    production: true,
    firebase: {
      apiKey: 'example-api-key',
      authDomain: 'example.firebaseapp.com',
      projectId: 'example-project',
      appId: '1:123:web:abc',
    },
    apiBaseUrl: 'https://api.example.com',
  };
}

describe('environment validation', () => {
  it('accepts a configured environment including a local HTTP API', () => {
    const config = validEnvironment();
    config.apiBaseUrl = 'http://localhost:8000';
    expect(isValidEnvironment(config)).toBe(true);
  });

  it.each(['apiKey', 'authDomain', 'projectId', 'appId'] as const)(
    'rejects a missing or placeholder Firebase %s',
    (field) => {
      for (const value of ['', '  ', 'YOUR_VALUE', '${FIREBASE_VALUE}']) {
        const config = validEnvironment();
        config.firebase[field] = value;
        expect(isValidEnvironment(config)).toBe(false);
      }
    },
  );

  it.each(['', 'YOUR_API_URL', '/api', 'ftp://example.com', 'https://', 'https://user:pass@example.com', 'https://example.com?x=1', 'https://example.com/#fragment'])(
    'rejects invalid API base URL %s',
    (value) => {
      const config = validEnvironment();
      config.apiBaseUrl = value;
      expect(isValidEnvironment(config)).toBe(false);
    },
  );

  it.each(['https://example.com', 'example.com/path', 'example.com:443', '-invalid.example.com'])(
    'rejects invalid Firebase auth domain %s',
    (value) => {
      const config = validEnvironment();
      config.firebase.authDomain = value;
      expect(isValidEnvironment(config)).toBe(false);
    },
  );
});

describe('application startup', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    root.innerHTML = '<app-root></app-root>';
  });

  it('starts the application when configuration is valid', async () => {
    const bootstrap = vi.fn().mockResolvedValue(undefined);
    await startApplication(validEnvironment(), root, bootstrap);
    expect(bootstrap).toHaveBeenCalledOnce();
    expect(root.querySelector('app-root')).not.toBeNull();
    expect(root.querySelector('[role="alert"]')).toBeNull();
  });

  it('shows a safe error and does not start the application when configuration is invalid', async () => {
    const config = validEnvironment();
    config.firebase.apiKey = '';
    config.firebase.appId = 'private-test-value';
    const bootstrap = vi.fn().mockResolvedValue(undefined);

    await startApplication(config, root, bootstrap);

    expect(bootstrap).not.toHaveBeenCalled();
    expect(root.querySelector('app-root')).toBeNull();
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('configuração do aplicativo está ausente ou é inválida');
    expect(root.textContent).not.toContain('private-test-value');
  });
});
