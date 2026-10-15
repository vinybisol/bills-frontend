/**
 * Template for local development. Copy this file to `environment.development.ts`
 * (git-ignored) and fill in the real values from your Firebase Web App config and
 * the API base URL. `ng serve` / `ng build --configuration=development` swap
 * `environment.ts` for `environment.development.ts` via fileReplacements.
 */
import type { AppEnvironment } from './environment.types';

export const environment: AppEnvironment = {
  production: false,
  firebase: {
    apiKey: 'YOUR_FIREBASE_API_KEY',
    authDomain: 'your-project.firebaseapp.com',
    projectId: 'your-project-id',
    appId: 'YOUR_FIREBASE_APP_ID',
  },
  apiBaseUrl: 'http://localhost:8000',
};
