// Importo lo necesario para crear un componente y usar OnInit.
import { Component, OnInit } from '@angular/core';

// Importo CommonModule de Angular para poder usar directivas como *ngIf y *ngFor.
import { CommonModule } from '@angular/common';

// Importo FormsModule para usar [(ngModel)] para enlazar el buscador.
import { FormsModule } from '@angular/forms';

// Importo RouterModule por si necesito usar routerLink.
import { RouterModule } from '@angular/router';

// Importo mi servicio y la interfaz de los libros.
import { LibrosService, Libro } from '../../services/libros.service';

@Component({
  selector: 'app-catalogo',
  // Indico que este componente es standalone (independiente, no necesita módulo).
  standalone: true,
  // Aquí indico todos los módulos que este componente puede usar.
  imports: [
    CommonModule,     // Para *ngFor, *ngIf, etc.
    FormsModule,      // Para [(ngModel)] del buscador.
    RouterModule      // Para usar routerLink en los libros.
  ],
  // Ruta al HTML que contiene la estructura del catálogo.
  templateUrl: './catalogo.component.html',
  // Ruta al CSS con los estilos de esta sección.
  styleUrls: ['./catalogo.component.css']
})
export class CatalogoComponent implements OnInit {
  // Aquí guardo todos los libros que me trae el backend.
  libros: Libro[] = [];

  // Aquí guardo los libros que coinciden con la búsqueda o categoría seleccionada.
  librosFiltrados: Libro[] = [];

  // Aquí guardo todas las categorías únicas detectadas desde los libros.
  categorias: string[] = [];

  // Aquí guardo qué categoría se ha seleccionado (si se ha hecho clic en alguna burbuja).
  categoriaSeleccionada: string | null = null;

  // Aquí guardo lo que escribe el usuario en el input del buscador.
  terminoBusqueda: string = '';

  // Este diccionario enlaza cada categoría con la imagen correspondiente de su burbuja.
  imagenesCategorias: { [categoria: string]: string } = {
    'Fantasía Épica': '/imagenes/burbuja_fantasia_epica.png',
    'Fantasía Heroica': '/imagenes/burbuja_fantasia_heroica_2.png',
    'Fantasía Oscura': '/imagenes/burbuja_fantasia_oscura_3.png',
    'Fantasía Romántica': '/imagenes/burbuja_fantasia_romantica_2.png',
    'Sci-Fi': '/imagenes/burbuja_fantasia_sci-fi_2.png',
    'Fantasía Urbana': '/imagenes/burbuja_fantasia_urbana.png',
    'Fantasía Histórica': '/imagenes/burbuja_fantasia_historica.png',
  };

  // Inyecto el servicio de libros para poder usarlo dentro de este componente.
  constructor(private librosService: LibrosService) {}

  // Esta función se ejecuta cuando se carga el componente por primera vez.
  ngOnInit(): void {
    // Llamo al servicio que me trae los libros desde el backend y me suscribo a la respuesta.
    this.librosService.cargarLibros().subscribe(data => {
      this.libros = data;                // Guardo todos los libros.
      this.librosFiltrados = [];         // Al principio no muestro nada hasta que se seleccione o se busque.
      this.categorias = [...new Set(this.libros.map(libro => libro.categoria))]; // Extraigo categorías únicas.
    });
  }

  // Esta función se ejecuta cuando se hace clic en una burbuja.
  filtrarPorCategoria(categoria: string): void {
    this.categoriaSeleccionada = categoria;  // Guardo la categoría seleccionada.
    this.filtrarLibros();                   // Llamo a la función que aplica el filtro.
  }

  // Esta función se ejecuta cada vez que se escribe algo en el buscador.
  buscarLibros(): void {
    this.filtrarLibros();  // Actualizo el listado filtrado con lo que se escribió.
  }

  // Esta función aplica el filtro tanto por categoría (si hay) como por búsqueda (si hay).
  filtrarLibros(): void {
    // Si no hay texto de búsqueda y no hay categoría seleccionada, no muestro libros.
    if (!this.terminoBusqueda && !this.categoriaSeleccionada) {
      this.librosFiltrados = [];
      return;
    }

    // Recorro todos los libros y me quedo con los que cumplan las condiciones
    this.librosFiltrados = this.libros.filter(libro => {
      const coincideCategoria = this.categoriaSeleccionada
        ? libro.categoria === this.categoriaSeleccionada     // Solo muestro los que sean de esa categoría.
        : true;                                              // Si no hay categoría, muestro todos.

      const coincideBusqueda = this.terminoBusqueda
        ? libro.titulo.toLowerCase().includes(this.terminoBusqueda.toLowerCase()) ||
          libro.autor.toLowerCase().includes(this.terminoBusqueda.toLowerCase())  // Coincide por título o autor.
        : true;

      // Devuelvo true solo si se cumplen ambos filtros (o uno si el otro está vacío).
      return coincideCategoria && coincideBusqueda;
    });
  }

  // Esta función reinicia todo: se borra búsqueda, categoría y resultados.
  limpiarCategoria(): void {
    this.categoriaSeleccionada = null;  // Quito la categoría seleccionada.
    this.terminoBusqueda = '';          // Limpio el input del buscador.
    this.librosFiltrados = [];          // Quito los resultados filtrados.
  }
}
