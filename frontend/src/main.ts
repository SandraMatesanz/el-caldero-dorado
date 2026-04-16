import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// Inicializamos la aplicación con los módulos necesarios
bootstrapApplication(AppComponent, appConfig)
  .catch(err => console.error(err));
