// Importo lo necesario para poder crear un servicio y hacer peticiones HTTP.
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Creo esta interfaz para definir claramente cómo luce un mensaje de contacto.
export interface MensajeContacto {
  id: number;
  nombre: string;
  email: string;
  tipo: string;
  mensaje: string;
  fecha: string;
}

@Injectable({
  providedIn: 'root'
})
export class ContactoService {

  // Creo esta propiedad para guardar la URL base de mi backend (donde están los mensajes de contacto).
  private apiUrl = 'http://localhost:3000/contactos';

  // Inyecto el módulo HttpClient para poder hacer peticiones al backend desde este servicio.
  constructor(private http: HttpClient) {}

  // Creo esta función para obtener todos los mensajes almacenados en la base de datos.
  obtenerMensajes(): Observable<MensajeContacto[]> {
    // Hago una petición GET a /contactos para traer todos los mensajes del formulario.
    return this.http.get<MensajeContacto[]>(this.apiUrl);
  }

  // Creo esta función para eliminar un mensaje concreto, pasándole su ID.
  eliminarMensaje(id: number): Observable<any> {
    // Hago una petición DELETE a /contactos/:id para que el backend lo borre.
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Creo esta función para buscar mensajes por nombre, email o tipo de contacto.
  buscarMensajes(termino: string): Observable<MensajeContacto[]> {
    // Hago una petición GET a /contactos/buscar?q=... pasando el término de búsqueda.
    return this.http.get<MensajeContacto[]>(`${this.apiUrl}/buscar?q=${encodeURIComponent(termino)}`);
  }
}
