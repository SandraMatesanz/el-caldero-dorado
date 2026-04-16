import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';  // Importo HttpClient para hacer peticiones HTTP.
import { Observable, BehaviorSubject } from 'rxjs';  // Importo Observable y BehaviorSubject para manejar estado reactivo.

// Defino una interfaz para el usuario, con los campos necesarios (nombre, rol).
export interface Usuario {
  nombre: string;
  rol: string;
  email: string;
  telefono: string;
  id: number;
}

// Defino una interfaz para que quede claro qué datos se envían al hacer login.
export interface UsuarioLogin {
  email: string;
  password: string;
}

// Otra interfaz para el formulario de registro, con los campos que pedimos.
export interface UsuarioRegistro {
  nombre: string;
  email: string;
  telefono: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private apiUrl = 'http://localhost:3000';  // URL base del backend.

  // Creo este BehaviorSubject inicializado con el usuario actual (si existe en localStorage)
  private usuarioSubject = new BehaviorSubject<Usuario | null>(this.obtenerUsuarioDesdeStorage());
  // Exponemos un observable para que cualquier componente pueda suscribirse.
  usuario$ = this.usuarioSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Función privada que recupera el usuario desde localStorage sin emitir (uso interno)
  private obtenerUsuarioDesdeStorage(): Usuario | null {
    const usuarioGuardado = localStorage.getItem('usuario');
    return usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  }

  // Fuerzo a que se emita el usuario actual desde localStorage (al iniciar la app o recargar)
  obtenerUsuario(): void {
    const usuario = this.obtenerUsuarioDesdeStorage();
    this.usuarioSubject.next(usuario);
  }

  // Creo esta función para devolver directamente el usuario desde localStorage (cuando lo necesito internamente en otros servicios). --> LO USO EN CARRITO.SERVICE.
  getUsuarioActual(): Usuario | null {
    return this.obtenerUsuarioDesdeStorage(); // Uso la función privada que ya tengo.
  }


  // Esta función la usamos para enviar los datos del login al backend y recibir la respuesta (usuario válido o error).
  login(datos: UsuarioLogin): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, datos);  // Hacemos la petición POST al backend.
  }

  // Esta función me sirve para enviar los datos de registro al backend y crear un nuevo usuario.
  registro(datos: UsuarioRegistro): Observable<any> {
    return this.http.post(`${this.apiUrl}/registro`, datos);  // Hacemos la petición POST para registrar un nuevo usuario.
  }

  // Guardamos el usuario en localStorage y notificamos a los componentes.
  actualizarUsuario(usuario: Usuario): void {
    localStorage.setItem('usuario', JSON.stringify(usuario));
    this.usuarioSubject.next(usuario);
  }

  // Cerramos sesión y notificamos.
  cerrarSesion(): void {
    localStorage.removeItem('usuario');
    this.usuarioSubject.next(null);
  }

  // Recuperamos el usuario (para uso en componentes).
  getUser(): Usuario | null {
    return this.obtenerUsuarioDesdeStorage();
  }

  // Verificamos si hay sesión activa.
  isLoggedIn(): boolean {
    return !!this.obtenerUsuarioDesdeStorage();
  }
}
