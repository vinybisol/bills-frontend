import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { startApplication } from './app/core/config/bootstrap';
import { environment } from './environments/environment';

startApplication(environment, document.body, () => bootstrapApplication(App, appConfig))
  .catch((err) => console.error(err));
