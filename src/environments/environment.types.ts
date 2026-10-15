/** Shared environment types (never swapped by fileReplacements). */
export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

export interface AppEnvironment {
  production: boolean;
  firebase: FirebaseConfig;
  apiBaseUrl: string;
}
