import type { AppEnvironment } from '../../../environments/environment.types';

function isConfigured(value: unknown): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value === value.trim()
    && !/\s/.test(value)
    && !/^your(?:[-_]|$)/i.test(value)
    && !/\$\{|[<>]/.test(value);
}

function isAuthDomain(value: unknown): boolean {
  return isConfigured(value)
    && /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(value);
}

function isApiBaseUrl(value: unknown): boolean {
  if (!isConfigured(value)) return false;

  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:')
      && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}

export function isValidEnvironment(value: AppEnvironment): boolean {
  return !!value?.firebase
    && isConfigured(value.firebase.apiKey)
    && isAuthDomain(value.firebase.authDomain)
    && isConfigured(value.firebase.projectId)
    && isConfigured(value.firebase.appId)
    && isApiBaseUrl(value.apiBaseUrl);
}

export function startApplication(
  config: AppEnvironment,
  root: HTMLElement,
  bootstrap: () => Promise<unknown>,
): Promise<unknown> {
  if (!isValidEnvironment(config)) {
    const message = root.ownerDocument.createElement('main');
    message.className = 'startup-error';
    message.setAttribute('role', 'alert');
    const title = root.ownerDocument.createElement('h1');
    title.textContent = 'Não foi possível iniciar o aplicativo';
    const description = root.ownerDocument.createElement('p');
    description.textContent = 'A configuração do aplicativo está ausente ou é inválida. Entre em contato com o responsável.';
    message.append(title, description);
    root.replaceChildren(message);
    return Promise.resolve();
  }

  return bootstrap();
}
