// Importo lo necesario para crear un componente standalone y trabajar con formularios.
import { Component } from '@angular/core';

// Necesito CommonModule para usar directivas como *ngIf o *ngFor dentro del HTML.
import { CommonModule } from '@angular/common';

// Importo herramientas de Angular para crear formularios reactivos con validaciones.
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

// Importo Router por si más adelante quiero redirigir tras iniciar sesión o registrarse.
import { Router } from '@angular/router';

// Importo el servicio de usuarios donde centralizo la lógica de login y registro.
import { UsuariosService } from '../../services/usuarios.service';

// Importo el servicio de autenticación que se encargará de gestionar el login y el estado de sesión.
/* import { AuthService } from '../../services/auth.service'; */

@Component({
  selector: 'app-login-registro',
  standalone: true,
  // Aquí indico los módulos que este componente necesita para funcionar correctamente.
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-registro.component.html',
  styleUrls: ['./login-registro.component.css']
})

export class LoginRegistroComponent {
  // Defino el formulario de login con email, contraseña y un checkbox para entrar como admin.
  formularioLogin: FormGroup;

  // Defino el formulario de registro con nombre, email, teléfono, contraseña y rol.
  formularioRegistro: FormGroup;

  // Esta variable la uso para alternar entre el formulario de login y el de registro.
  mostrarLogin = true;

  // Aquí guardo el mensaje que quiero mostrar debajo del formulario (error o éxito).
  mensaje: string = '';

  // Esta bandera me sirve para saber si el mensaje que se muestra es de error o no.
  esError: boolean = false;

  // Aquí guardo el nombre del usuario que ha iniciado sesión (opcional, por si lo usamos).
  nombreUsuario: string = '';

  // Aquí guardo el rol que tiene el usuario (cliente o admin).
  rolUsuario: string = '';

  // Constructor donde inicializo los formularios e inyecto las dependencias necesarias.
  constructor(
    private fb: FormBuilder,
    private usuariosService: UsuariosService, // Inyecto el servicio que acabo de crear. // Inyecto el servicio de autenticación.
    private router: Router
  ) {
    // Formulario de login: requiere un email válido, contraseña y un campo para marcar si quiere entrar como admin.
    this.formularioLogin = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      admin: [false] // Este checkbox lo añado solo como indicativo visual. El backend reconocerá el rol igual por email.
    });

    // Formulario de registro: requiere nombre, email válido, teléfono (SOLO 9 dígitos), y contraseña (mínimo 8).
    this.formularioRegistro = this.fb.group({
      nombre: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [
        Validators.required,
        Validators.pattern(/^\d{9}$/)  // Solo 9 dígitos numéricos exactos.
      ]],
      password: ['', [
        Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/) // Al menos una minúscula, una mayúscula y un número.
      ]],
      rol: ['cliente'], // Por defecto todos son cliente. Solo se modificará si clicamos la opción de entrar como admin.
      esAdmin: [false], // Checkbox que activa modo administrador.
      claveAdmin: [''] // Campo para la clave mágica de admin.
    });
  }

  // Variable para manejar si se muestra u oculta la contraseña en login y registro
  verContrasena = false;  // Para el registro
  mostrarPasswordLogin = false;  // Para el login

  // Función que cambia el tipo de input para mostrar/ocultar contraseña en el login
  toggleMostrarPasswordLogin(): void {
    this.mostrarPasswordLogin = !this.mostrarPasswordLogin;
  }

  // Función que cambia el tipo de input para mostrar/ocultar contraseña en el registro
  toggleMostrarPasswordRegistro(): void {
    this.verContrasena = !this.verContrasena;
  }

  // Esta función cambia entre los formularios de login y registro.
  cambiarVista(): void {
    // Cambio el valor de mostrarLogin para alternar entre vistas.
    this.mostrarLogin = !this.mostrarLogin;

    // Limpio el mensaje anterior por si había algún error o confirmación.
    this.mensaje = '';

    // También borro el estado de error para que el mensaje no se muestre en rojo.
    this.esError = false;
  }

  // Función que se ejecuta al enviar el formulario de login.
  enviarLogin(): void {
    // Verifico que los campos email y password estén rellenados correctamente.
    if (!this.formularioLogin.valid) {
      this.mensaje = 'Por favor, rellena tanto el email como la contraseña.';
      this.esError = true;
      return;
    }

    // Uso el servicio UsuariosService para realizar el login del usuario.
    this.usuariosService.login({
      email: this.formularioLogin.value.email, password: this.formularioLogin.value.password
    }).subscribe((respuesta: any) => {

        // Actualizo también el estado del usuario en el servicio global (para el header).
        this.usuariosService.actualizarUsuario(respuesta.usuario);

        // Redirigimos a la página de inicio para ambos roles (admin y cliente)
        this.router.navigate(['/inicio']);  // Redirigir a inicio para ambos roles

        // Extraigo los datos (nombre + rol) del usuario desde la respuesta.
        this.nombreUsuario = respuesta.usuario.nombre;
        this.rolUsuario = respuesta.usuario.rol;

        // Muestro un mensaje personalizado según el rol del usuario.
        if (this.rolUsuario === 'admin') {
          this.mensaje = `Bienvenido/a, ${this.nombreUsuario} (Administrador)`;
        } else {
          this.mensaje = `Bienvenido/a, ${this.nombreUsuario} (Cliente)`;
        }

        // Como todo fue bien, borro el estado de error.
        this.esError = false;
      },
      (error) => {
        // Si el backend responde con error 401 o 404, es porque email o contraseña son incorrectos.
        if (error.status === 401 || error.status === 404) {
          this.mensaje = 'Email o contraseña incorrectos. Inténtalo de nuevo.';
        } else {
          // Si es otro tipo de error, muestro un mensaje genérico o el mensaje que venga del servidor.
          this.mensaje = error.error.message || 'Ha ocurrido un error inesperado al iniciar sesión.';
        }

        // Marco que hubo un error para que el mensaje se muestre en rojo.
        this.esError = true;
      }
    );
  }

  // Función que se ejecuta cuando el usuario intenta registrarse.
  enviarRegistro(): void {
    // Compruebo si hay errores en los campos del formulario.
    if (!this.formularioRegistro.valid) {
      // Si el email no tiene formato válido.
      if (this.formularioRegistro.get('email')?.hasError('email')) {
        this.mensaje = 'Introduce un email válido que contenga "@" y un dominio.';
      // Si el teléfono no tiene exactamente 9 dígitos.
      } else if (this.formularioRegistro.get('telefono')?.hasError('pattern')) {
        this.mensaje = 'El número de teléfono debe tener exactamente 9 dígitos numéricos.';
      // Si la contraseña no cumple los requisitos mínimos.
      } else if (this.formularioRegistro.get('password')?.hasError('pattern')) {
        this.mensaje = 'La contraseña debe tener mínimo 8 caracteres, incluyendo una mayúscula, una minúscula y un número.';
      // Si hay cualquier otro error.
      } else {
        this.mensaje = 'Por favor, completa correctamente todos los campos del formulario.';
      }

      // Indico que hay error para mostrar el mensaje en color rojo.
      this.esError = true;
      return;
    }

    // Extraigo todos los datos del formulario.
    const datos = this.formularioRegistro.value;

    // Si el usuario ha marcado la opción de registrarse como admin, reviso la clave secreta.
    if (datos.esAdmin) {
      // Verifico que la clave introducida coincida con la que yo defino como clave mágica.
      if (datos.claveAdmin !== 'admincaldero2025') {
        // Si la clave está mal, no dejo que se registre como admin.
        this.mensaje = 'La clave de administrador es incorrecta. No se ha podido crear la cuenta como admin.';
        this.esError = true;
        return;
      }

      // Si la clave es correcta, marco el rol como admin.
      datos.rol = 'admin';
    } else {
      // Si no ha marcado el checkbox, asigno rol de cliente por defecto.
      datos.rol = 'cliente';
    }

    // Borro los campos auxiliares que solo usamos en el frontend.
    delete datos.esAdmin;
    delete datos.claveAdmin;

    // Si todo está correcto, envío los datos al backend usando UsuariosService.
    this.usuariosService.registro(datos).subscribe(
      (respuesta) => {
        // Si todo fue bien, muestro el mensaje del servidor y cambio a la vista de login.
        this.mensaje = respuesta.message;
        this.esError = false;
        this.mostrarLogin = true;
      },
      (error) => {
        // Si el servidor devuelve un error, muestro el mensaje que venga o uno genérico.
        this.mensaje = error.error.message || 'Error inesperado al registrar. Inténtalo más tarde.';
        this.esError = true;
      }
    );
  }

    /* // Esta función se ejecutará si el usuario hace clic en "¿Olvidaste tu contraseña?".
    simularOlvidoContrasena(): void {
      // Muestro un mensaje ficticio como si fuera un sistema real de recuperación.
      this.mensaje = 'Si esta fuera una versión real, recibirías un correo para restablecer tu contraseña. 😉';
      this.esError = false;
    } */
}
