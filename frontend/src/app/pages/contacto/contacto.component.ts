// Importo los módulos necesarios para construir el componente y hacer formularios reactivos y peticiones HTTP.
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';

// Declaro el componente como standalone, con su selector, template y estilos.
@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [
    CommonModule,   // Necesario para usar directivas como *ngIf y *ngFor en el HTML.
    FormsModule,    // Para habilitar el enlace [(ngModel)] en los inputs del formulario.
    HttpClientModule // Para poder hacer peticiones HTTP con HttpClient.
  ],
  templateUrl: './contacto.component.html',  // Enlace al archivo HTML del formulario.
  styleUrls: ['./contacto.component.css']    // Enlace a los estilos específicos del componente.
})
export class ContactoComponent {
  // Objeto donde se almacenan los valores del formulario. Se enlaza al HTML mediante [(ngModel)].
  contacto = {
    nombre: '',
    email: '',
    tipo: '',
    mensaje: ''
  };

  // Variables para mostrar mensajes visuales junto al botón de envío.
  mensajeEstado = ''; // Mensaje a mostrar (éxito o error).
  mensajeTipo: 'exito' | 'error' | '' = ''; // Tipo de mensaje para los estilos.

  // Inyecto el servicio HttpClient para poder hacer peticiones al backend.
  constructor(private http: HttpClient) {}

  // Función que se ejecuta al enviar el formulario.
  enviarFormulario(): void {
    // Compruebo que todos los campos estén rellenos antes de enviar la solicitud.
    if (
      this.contacto.nombre.trim() &&
      this.contacto.email.trim() &&
      this.contacto.tipo.trim() &&
      this.contacto.mensaje.trim()
    ) {
      // Defino las cabeceras que acompañan la solicitud POST (para indicar que se envía JSON).
      const httpOptions = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        })
      };

      // Envío los datos al backend usando POST. El backend está escuchando en localhost:3000/contacto.
      this.http.post<any>('http://localhost:3000/contacto', this.contacto, httpOptions).subscribe({
        // Si la petición tiene éxito, se ejecuta este bloque.
        next: (response) => {
          console.log('Respuesta completa del servidor:', response);

          // El backend devuelve success: true si se ha guardado correctamente.
          if (response.success) {
            this.mensajeEstado = 'Tu mensaje ha sido enviado con éxito. ¡Gracias por escribir al Caldero Dorado!';
            this.mensajeTipo = 'exito';
            // Limpio el formulario para permitir otro mensaje nuevo.
            this.contacto = {
              nombre: '',
              email: '',
              tipo: '',
              mensaje: ''
            };
          } else {
            // Si el backend responde con success: false, muestro el mensaje recibido.
            this.mensajeEstado = 'Hubo un problema al procesar tu mensaje: ' + response.message;
            this.mensajeTipo = 'error';
          }
        },
        // Este bloque se ejecuta si la petición falla (por ejemplo, el servidor no responde o devuelve 500).
        error: (err) => {
          console.error('Error completo:', err);

          // Mensaje general por defecto.
          let errorMessage = 'Ha ocurrido un error al enviar tu mensaje.';

          // Si el backend proporciona más información, la añado al mensaje.
          if (err.error && err.error.message) {
            errorMessage += ` Detalles: ${err.error.message}`;
          } else if (err.status) {
            // También muestro el código HTTP si está disponible.
            errorMessage += ` Código de error: ${err.status}`;
          }

          this.mensajeEstado = errorMessage;
          this.mensajeTipo = 'error';
        }
      });

    } else {
      // Si algún campo está vacío, informo al usuario.
      this.mensajeEstado = '⚠️ Por favor, completa todos los campos del formulario antes de enviarlo.';
      this.mensajeTipo = 'error';
    }
  }
}
