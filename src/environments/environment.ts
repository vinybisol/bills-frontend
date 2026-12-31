/**
 * Base / production environment (committed — NO SECRETS HERE).
 *
 * Values are intentionally empty. The release candidate workflow regenerates this
 * file from GitHub Actions configuration before the production build. For local
 * development, copy `environment.development.example.ts` to `environment.development.ts` and fill in
 * your own Firebase config + API URL (that file is git-ignored).
 */
import type { AppEnvironment } from './environment.types';

export const environment: AppEnvironment = {
  production: true,
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: '',
  },
  apiBaseUrl: '',
};
