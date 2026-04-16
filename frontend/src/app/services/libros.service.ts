// Importo lo necesario de Angular para crear un servicio.
import { Injectable } from '@angular/core';

// Importo el cliente HTTP que me permite hacer peticiones a archivos o APIs.
import { HttpClient } from '@angular/common/http';

// Importo "Observable" de la librería rxjs para trabajar con datos asíncronos.
import { Observable } from 'rxjs';


// Aquí defino una interfaz para dejar claro cómo debe ser cada libro. Es como un "molde" o plantilla con los campos que debe tener.
export interface Libro {
  id: number;
  titulo: string;
  autor: string;
  categoria: string;
  precio: number;
  sinopsis: string;
  imagen: string;
}

// Esto marca mi clase como un servicio que se puede usar en toda la app.
@Injectable({
  providedIn: 'root' // Lo hago accesible de forma global.
})


export class LibrosService {
  // Inyecto el HttpClient en el constructor para poder usarlo en este servicio.
  constructor(private http: HttpClient) {}


  /* Esta función obtiene los libros mediante una petición GET al servidor backend, que devuelve un array de libros con la estructura que definí en la interfaz.
    Así se muestran los datos reales que tengo almacenados en la base de datos. */
  cargarLibros(): Observable<Libro[]> {
    return this.http.get<Libro[]>('http://localhost:3000/libros');
  }

  /* Esta función obtiene un libro específico desde el backend usando su ID. Hace una petición GET a la ruta /libros/:id del servidor, y devuelve los datos
    del libro correspondiente. */
  obtenerLibroPorId(id: number): Observable<Libro> {
    return this.http.get<Libro>(`http://localhost:3000/libros/${id}`);
    }

  /* Esta función permite crear un nuevo libro en el backend. Hago una petición POST enviando todos los datos del nuevo libro
    al servidor para que lo inserte en la base de datos. */
  crearLibro(libro: Libro): Observable<any> {
    return this.http.post('http://localhost:3000/libros', libro);
  }

  /* Esta función permite actualizar un libro ya existente en el backend. Hago una petición PUT a la ruta /libros/:id enviando los nuevos datos
    del libro para que se reemplacen en la base de datos. */
  editarLibro(id: number, libro: Libro): Observable<any> {
    return this.http.put(`http://localhost:3000/libros/${id}`, libro);
  }


  /* Esta función elimina un libro específico del backend usando su ID. Hago una petición DELETE a la ruta /libros/:id para que
    se elimine de la base de datos el libro correspondiente. */
  eliminarLibro(id: number): Observable<any> {
    return this.http.delete(`http://localhost:3000/libros/${id}`);
    }
}
