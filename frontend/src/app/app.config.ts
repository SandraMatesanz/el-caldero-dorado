// Importo lo necesario para configurar mi aplicación Angular.
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations'; //Importo animaciones.

// Esto me permite usar el sistema de rutas en Angular.
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// Esto me permite hacer peticiones HTTP desde el frontend.
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  // Aquí meto los servicios y módulos que necesito que estén disponibles en la aplicación.
  providers: [
    provideRouter(routes), // Le paso las rutas que he definido.
    provideHttpClient(),   // Habilito el cliente HTTP para conectarme al backend.
    provideAnimations() // Activo las animaciones necesarias para ngx-bootstrap
  ]
};
