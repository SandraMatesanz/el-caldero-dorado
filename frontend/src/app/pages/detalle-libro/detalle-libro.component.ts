import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router'; // Me permite acceder a los parámetros que vienen por la URL.
import { LibrosService, Libro } from '../../services/libros.service';  // Importo mi servicio y la interfaz Libro.
import { CommonModule } from '@angular/common';   // Para que funcionen directivas básicas de Angular.
import { RouterModule } from '@angular/router';  // Para que funcionen los routerLink.
import { CarritoService } from '../../services/carrito.service'; // Importo mi servicio carrito.
import { UsuariosService } from '../../services/usuarios.service'; // Importo el servicio de usuarios para verificar que he iniciado sesión.


@Component({
  selector: 'app-detalle-libro',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './detalle-libro.component.html',
  styleUrls: ['./detalle-libro.component.css']
})

export class DetalleLibroComponent implements OnInit {

  // Creo una variable para guardar los datos del libro que voy a mostrar.
  libro!: Libro;

  // Creo esta variable para mostrar un mensaje temporal cuando se añade un libro al carrito.
  mensajeCarrito: string | null = null;

  // Inyecto tanto el servicio de libros como la ruta activada (para leer el id que viene por la URL), como el servicio del carrito.
  constructor(
    private route: ActivatedRoute,
    private librosService: LibrosService,
    private carritoService: CarritoService, // Añado esto para poder usar el servicio del carrito.
    private usuariosService: UsuariosService // Inyecto el servicio para saber si hay usuario logueado
  ) {}

  ngOnInit(): void {
    // Capturo el ID del libro que viene en la URL (por ejemplo, /libros/5 → id = 5).
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Llamo al servicio y pido el libro con ese ID
    this.librosService.obtenerLibroPorId(id).subscribe((data) => {
    this.libro = data; // Guardo los datos del libro en mi variable para poder mostrarlo en el HTML.
    });
  }


    // Creo esta función para añadir el libro actual al carrito.
anadirAlCarrito(): void {
  // Verifico primero si hay un usuario logueado.
  const usuarioActual = this.usuariosService.getUsuarioActual();

  // Verifico si el usuario NO está logueado
  if (!usuarioActual) {
    // Si no hay usuario, muestro un aviso indicando que debe iniciar sesión para añadir al carrito.
    this.mensajeCarrito = '🛑 Debes iniciar sesión para añadir libros al carrito';

    // Oculto el mensaje automáticamente después de unos segundos.
    setTimeout(() => {
      this.mensajeCarrito = null;
    }, 3000);

    // Se detiene la función aquí para evitar que se intente añadir el libro.
    return;
  }

  // Verifico si existe un libro cargado (por seguridad).
  if (this.libro) {
    // Si existe, llamo al servicio y paso los datos del libro para guardarlo en el carrito.
    this.carritoService.agregarLibro({
      id: this.libro.id,
      titulo: this.libro.titulo,
      precio: this.libro.precio,
      imagen: this.libro.imagen,
      autor: this.libro.autor,
      categoria: this.libro.categoria,
      sinopsis: this.libro.sinopsis
    });

    console.log('Libro que intento añadir:', this.libro);

    // Muestro un mensaje visual indicando que se añadió correctamente.
    this.mensajeCarrito = '🧺 Libro añadido al carrito';

    // Oculto el mensaje automáticamente después de 2.5 segundos.
    setTimeout(() => {
      this.mensajeCarrito = null;
    }, 2500);
  }
}


}
