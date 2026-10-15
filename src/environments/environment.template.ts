/**
 * Template consumed by the deploy workflow via `envsubst`. The CI step exports the
 * Firebase config + API URL as environment variables and substitutes the ${...}
 * placeholders below to produce a real `environment.ts` at deploy time.
 *
 * NOT used by local/CI builds — it only feeds `envsubst`. No secrets live here.
 */
import type { AppEnvironment } from './environment.types';

export const environment: AppEnvironment = {
  production: true,
  firebase: {
    apiKey: '${FIREBASE_API_KEY}',
    authDomain: '${FIREBASE_AUTH_DOMAIN}',
    projectId: '${FIREBASE_PROJECT_ID}',
    appId: '${FIREBASE_APP_ID}',
  },
  apiBaseUrl: '${API_BASE_URL}',
};
