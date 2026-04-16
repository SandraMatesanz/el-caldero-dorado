// Importo lo necesario para crear un componente standalone.
import { Component, OnInit } from '@angular/core';
// Importo CommonModule para poder usar *ngFor, *ngIf, etc.
import { CommonModule } from '@angular/common';
// Importo el servicio del carrito que me permite acceder a los libros guardados.
import { CarritoService, LibroCarrito } from '../../services/carrito.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css']
})
export class CarritoComponent implements OnInit {
  // Creo esta lista para guardar los libros que hay actualmente en el carrito.
  libros: LibroCarrito[] = [];

  // Creo esta variable para almacenar el total de todos los libros.
  total: number = 0;

  constructor(private carritoService: CarritoService) {}

  // Cuando se abre esta página del carrito por primera vez, me suscribo al observable del carrito.
  ngOnInit(): void {
    // Antes de suscribirme, fuerzo que se recargue el carrito desde localStorage.
    const carritoActual = this.carritoService.obtenerCarrito();
    this.carritoService['carritoSubject'].next(carritoActual); // Fuerzo la emisión manual para evitar que se quede vacío.

    // Me suscribo al observable para reaccionar a los cambios del carrito en tiempo real.
    this.carritoService.carrito$.subscribe((carrito) => {
      this.libros = carrito; // Actualizo la lista local con el contenido actual del carrito.

      // Calculo el total teniendo en cuenta la cantidad de ejemplares de cada libro.
      this.total = carrito.reduce((acc, libro) => acc + (libro.precio * (libro.cantidad || 1)), 0);
    });
  }

  // Creo esta función para eliminar un ejemplar de un libro del carrito.
  reducirCantidad(id: number, event: Event): void {
    event.preventDefault(); // Se evita el comportamiento por defecto del botón (como hacer scroll)
    event.stopPropagation(); // Se detiene la propagación del evento en el DOM
    this.carritoService.restarCantidad(id); // Resto un ejemplar del libro. Si solo queda uno, lo elimina.
  }

  // Creo esta función para aumentar la cantidad de un libro.
  aumentarCantidad(libro: LibroCarrito, event: Event): void {
    event.preventDefault(); // Se evita el comportamiento por defecto del botón
    event.stopPropagation(); // Se detiene la propagación del evento
    this.carritoService.agregarLibro(libro); // Añado otro ejemplar del mismo libro.
  }

  // Creo esta función para eliminar un libro por completo, sin importar la cantidad.
  quitarLibro(id: number, event: Event): void {
    event.preventDefault(); // Se evita el comportamiento por defecto del botón
    event.stopPropagation(); // Se detiene la propagación del evento
    this.carritoService.eliminarLibro(id, true); // Paso un segundo parámetro indicando que quiero quitarlo del todo.
  }

  // Creo esta función para vaciar completamente el carrito.
  vaciarCarrito(): void {
    this.carritoService.vaciarCarrito(); // Llamo al servicio para eliminar todos los libros del carrito.
  }
}
