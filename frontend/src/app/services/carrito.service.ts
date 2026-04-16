// Importo lo necesario para crear un servicio compartido en Angular.
import { Injectable } from '@angular/core';
// Importo el servicio de usuarios para poder identificar al usuario logueado.
import { UsuariosService } from './usuarios.service';
import { BehaviorSubject } from 'rxjs'; // Añado esto para poder emitir cambios reactivos.

// Defino una interfaz para representar un libro en el carrito.
export interface LibroCarrito {
  id: number;
  titulo: string;
  precio: number;
  imagen: string;
  autor?: string;
  categoria?: string;
  sinopsis?: string;
  cantidad?: number; // Añado esto para permitir múltiples unidades del mismo libro
}

@Injectable({
  providedIn: 'root',
})
export class CarritoService {
  constructor(private usuariosService: UsuariosService) {
    // Una vez que el servicio ha sido completamente construido, cargo el carrito desde localStorage.
    const carritoInicial = this.obtenerCarrito();     // Recupero el carrito actual desde localStorage.
    this.carritoSubject.next(carritoInicial);         // Emito el carrito una vez tengo acceso al usuario.
  }

  // Inicializo el carrito con un array vacío para evitar errores durante la construcción del servicio.
  private carritoSubject = new BehaviorSubject<LibroCarrito[]>([]);
  carrito$ = this.carritoSubject.asObservable(); // Exponemos el observable para que otros se puedan suscribir.

  // Creo esta función para obtener la clave de localStorage según el usuario logueado.
  private obtenerClaveCarrito(): string | null {
    // Recupero el usuario actual desde localStorage (uso interno).
    const usuario = this.usuariosService.getUsuarioActual();
    // Devuelvo una clave personalizada si el usuario está logueado, si no, devuelvo null.
    return usuario ? `carrito_usuario_${usuario.id}` : null;
  }

  // Creo esta función para obtener el carrito actual del usuario logueado.
  obtenerCarrito(): LibroCarrito[] {
    const clave = this.obtenerClaveCarrito();
    if (!clave) return []; // Si no hay clave, se devuelve un carrito vacío.
    const datos = localStorage.getItem(clave);
    return datos ? JSON.parse(datos) : []; // Si hay datos, los parseo; si no, devuelvo array vacío.
  }

  // Creo esta función privada para guardar el carrito actualizado en localStorage.
  private guardarCarrito(carrito: LibroCarrito[]): void {
    const clave = this.obtenerClaveCarrito();
    if (clave) {
      localStorage.setItem(clave, JSON.stringify(carrito)); // Guardo el carrito en localStorage.
      this.carritoSubject.next(carrito); // Emito el nuevo estado del carrito para que los componentes lo detecten.
    }

    console.log('Carrito actualizado:', carrito);
  }

  // Creo esta función para agregar un libro al carrito (y sumar cantidad si ya existe).
  agregarLibro(libro: LibroCarrito): void {
    const carrito = this.obtenerCarrito();
    const existente = carrito.find((l) => l.id === libro.id);

    // Verifico si el libro ya está en el carrito.
    if (existente) {
      // Si ya está, aumento la cantidad.
      existente.cantidad = (existente.cantidad || 1) + 1;
    } else {
      // Si no está, lo agrego con cantidad 1.
      libro.cantidad = 1;
      carrito.push(libro);
    }

    // Guardo y emito el nuevo carrito actualizado.
    this.guardarCarrito(carrito);
  }

  // Creo esta función para eliminar un libro del carrito (puedo restar cantidad o eliminarlo por completo).
  eliminarLibro(idLibro: number, eliminarTodo: boolean = false): void {
    const carrito = this.obtenerCarrito();
    const existente = carrito.find((l) => l.id === idLibro);

    // Verifico si quiero eliminar el libro completamente o reducir solo la cantidad.
    if (eliminarTodo || !existente || !existente.cantidad || existente.cantidad <= 1) {
      // Si eliminarTodo es true, o solo hay una unidad, elimino el libro del carrito.
      const nuevoCarrito = carrito.filter((l) => l.id !== idLibro);
      this.guardarCarrito(nuevoCarrito);
      return;
  }

    // Si hay más de una unidad, simplemente reduzco la cantidad.
    existente.cantidad -= 1;
    this.guardarCarrito(carrito);
  }


  // Creo esta función para vaciar completamente el carrito del usuario.
  vaciarCarrito(): void {
    const clave = this.obtenerClaveCarrito();
    if (clave) {
      localStorage.removeItem(clave); // Elimino el carrito del almacenamiento local.
      this.carritoSubject.next([]);   // Emito un carrito vacío para actualizar los componentes.
    }
  }

  // Creo esta función para forzar que se vuelva a emitir el carrito actual.
  refrescarCarrito(): void {
    const datos = this.obtenerCarrito();
    this.carritoSubject.next(datos);
  }

  /* Creo esta función para reducir la cantidad de un libro del carrito.
   Si tiene más de una unidad, simplemente resto una. Si solo queda una unidad, lo elimino completamente. */
  restarCantidad(idLibro: number): void {
    const carrito = this.obtenerCarrito();
    const index = carrito.findIndex((l) => l.id === idLibro);

    // Verifico si el libro existe en el carrito.
    if (index !== -1) {
      const libro = carrito[index];

      // Verifico cuántas unidades hay de este libro.
      if (libro.cantidad && libro.cantidad > 1) {
        // Si hay más de una unidad, reduzco la cantidad en 1.
        libro.cantidad--;
      } else {
        // Si solo queda una unidad, elimino el libro del carrito.
        carrito.splice(index, 1);
      }

      // Guardo el carrito actualizado en localStorage y lo emito.
      this.guardarCarrito(carrito);
    }
  }

}
