// Importo lo necesario para crear un componente standalone y detectar cambios.
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';

// Importo mis servicios e interfaces necesarias.
import { LibrosService, Libro } from '../../services/libros.service';
import { UsuariosService } from '../../services/usuarios.service';

@Component({
  selector: 'app-admin-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin-catalogo.component.html',
  styleUrls: ['./admin-catalogo.component.css']
})
export class AdminCatalogoComponent implements OnInit {
  // Reutilizo las mismas variables que en el componente original del cliente.
  libros: Libro[] = [];               // Guardo aquí todos los libros recibidos del backend.
  librosFiltrados: Libro[] = [];      // Guardo solo los que cumplen filtros de búsqueda o categoría.
  categorias: string[] = [];          // Guardo las categorías únicas detectadas.
  categoriaSeleccionada: string | null = null; // Guardo la categoría en la que el admin hizo clic.
  terminoBusqueda: string = '';       // Guardo lo que escribe el admin en el buscador.

  // Utilizo el mismo mapa de imágenes para las burbujas.
  imagenesCategorias: { [categoria: string]: string } = {
    'Fantasía Épica': '/imagenes/burbuja_fantasia_epica.png',
    'Fantasía Heroica': '/imagenes/burbuja_fantasia_heroica_2.png',
    'Fantasía Oscura': '/imagenes/burbuja_fantasia_oscura_3.png',
    'Fantasía Romántica': '/imagenes/burbuja_fantasia_romantica_2.png',
    'Sci-Fi': '/imagenes/burbuja_fantasia_sci-fi_2.png',
    'Fantasía Urbana': '/imagenes/burbuja_fantasia_urbana.png',
    'Fantasía Histórica': '/imagenes/burbuja_fantasia_historica.png',
  };

  // Creo esta variable para comprobar si el usuario es admin.
  esAdmin: boolean = false;

  // Creo esta variable para saber si el formulario debe mostrarse.
  mostrarFormulario: boolean = false;

  // Creo esta variable para guardar el estado actual del formulario: "crear" o "editar".
  modoFormulario: 'crear' | 'editar' | null = null;

  // Creo esta variable para almacenar el libro que se está editando (si es que hay alguno).
  libroEditando: Libro | null = null;

  // Inyecto el servicio de libros, el de usuarios y el router para navegación.
  constructor(
    private librosService: LibrosService,
    private usuariosService: UsuariosService,
    private router: Router
  ) { }

  // Cuando se carga el componente por primera vez, verifico el rol y cargo los libros.
  ngOnInit(): void {
    // Obtengo el usuario actual desde el servicio.
    const usuario = this.usuariosService.getUsuarioActual();

    // Verifico si el usuario tiene el rol 'admin'.
    if (usuario && usuario.rol === 'admin') {
      this.esAdmin = true; // Si es admin, activo las funcionalidades especiales.
    }

    // Llamo al backend para obtener todos los libros disponibles.
    this.librosService.cargarLibros().subscribe(data => {
      this.libros = data; // Guardo todos los libros tal como vienen del backend.
      this.librosFiltrados = []; // Al principio no muestro ninguno hasta que se seleccione una categoría o se busque algo.

      // Extraigo y organizo las categorías únicas desde la lista de libros.
      this.categorias = [...new Set(this.libros.map(libro => libro.categoria))];
    });
  }

  // Esta función se ejecuta cuando se hace clic en una burbuja de categoría.
  filtrarPorCategoria(categoria: string): void {
    this.categoriaSeleccionada = categoria; // Guardo la categoría seleccionada.
    this.filtrarLibros(); // Llamo a la función general que aplica todos los filtros.
  }

  // Esta función se ejecuta cada vez que el admin escribe algo en el buscador.
  buscarLibros(): void {
    this.filtrarLibros(); // Aplico nuevamente los filtros combinados.
  }

  // Esta función filtra los libros tanto por texto de búsqueda como por categoría.
  filtrarLibros(): void {
    // Verifico si no hay ni búsqueda ni categoría seleccionada.
    if (!this.terminoBusqueda && !this.categoriaSeleccionada) {
      this.librosFiltrados = []; // Si no hay ningún filtro, limpio la vista de libros.
      return; // Se detiene la ejecución porque no hay nada que mostrar.
    }

    // Aplico los filtros combinados a todos los libros que tengo cargados.
    this.librosFiltrados = this.libros.filter(libro => {
      // Verifico si el libro pertenece a la categoría seleccionada.
      const coincideCategoria = this.categoriaSeleccionada
        ? libro.categoria === this.categoriaSeleccionada // Si hay categoría, comparo con la del libro.
        : true; // Si no hay categoría, acepto todos.

      // Verifico si el texto buscado coincide con el título o el autor.
      const coincideBusqueda = this.terminoBusqueda
        ? libro.titulo.toLowerCase().includes(this.terminoBusqueda.toLowerCase()) || // título o autor.
        libro.autor.toLowerCase().includes(this.terminoBusqueda.toLowerCase())
        : true; // Si no hay texto de búsqueda, acepto todos.

      // Devuelvo true solo si el libro cumple ambos filtros.
      return coincideCategoria && coincideBusqueda;
    });
  }

  // Esta función reinicia los filtros y limpia los resultados mostrados.
  limpiarCategoria(): void {
    this.categoriaSeleccionada = null; // Quito la categoría seleccionada.
    this.terminoBusqueda = ''; // Borro el texto que haya en el buscador.
    this.librosFiltrados = []; // Limpio la lista de libros filtrados.
  }

  // Esta función permite eliminar un libro del catálogo como admin.
  eliminarLibro(id: number): void {
    // Verifico si el admin realmente quiere borrar el libro mediante una ventana de confirmación.
    const confirmar = window.confirm('¿Estás segura de que quieres eliminar este libro?');

    // Verifico si el usuario confirmó la eliminación.
    if (confirmar) {
      // Si el usuario confirma, llamo al servicio para eliminar el libro por su ID.
      this.librosService.eliminarLibro(id).subscribe({
        next: () => {
          // Quito el libro del array local para que desaparezca de la vista.
          this.libros = this.libros.filter(libro => libro.id !== id);
          // Vuelvo a aplicar los filtros para que la vista se actualice correctamente.
          this.filtrarLibros();
        },
        error: () => {
          // Si hay un error al eliminar, se muestra un mensaje.
          alert('Ha ocurrido un error al intentar eliminar el libro.');
        }
      });
    }
  }

  // Esta función sirve para cancelar el formulario y volver al catálogo principal.
  cancelarFormulario(): void {
    // Oculto el formulario de creación/edición.
    this.mostrarFormulario = false;
    // Reinicio el modo del formulario (crear o editar).
    this.modoFormulario = null;
    // Limpio la variable del libro que se estaba editando.
    this.libroEditando = null;
  }

  // Esta función se ejecuta cuando hago clic en el botón de "+ Nuevo libro".
  nuevoLibro(): void {
    // Muestro el formulario en pantalla.
    this.mostrarFormulario = true;
    // Establezco el modo del formulario como "crear".
    this.modoFormulario = 'crear';

    // Verifico si estoy dentro de una categoría para no pedirla manualmente. Si sí hay una categoría seleccionada, uso esa directamente y oculto el campo del formulario.
    this.libroEditando = {
      titulo: '',
      autor: '',
      categoria: this.categoriaSeleccionada || '',
      precio: 0,
      sinopsis: '',
      imagen: ''
    } as Libro; // Esto evita el error de tipo, si el campo 'id' es obligatorio en la interfaz.
  }

  // Esta función se ejecuta cuando hago clic en el botón "Editar" de un libro.
  editarLibro(libro: Libro): void {
    // Muestro el formulario en pantalla.
    this.mostrarFormulario = true;
    // Establezco el modo del formulario como "editar".
    this.modoFormulario = 'editar';
    // Hago una copia del libro para editarlo sin modificar el original directamente.
    this.libroEditando = { ...libro };
  }

// Esta función se ejecuta cuando se envía el formulario, ya sea para crear o editar un libro.
guardarLibro(): void {
  // Verifico si hay un libro cargado en el formulario
  if (!this.libroEditando) return;

  // Me aseguro de que el precio sea un número decimal válido
  this.libroEditando.precio = parseFloat(this.libroEditando.precio.toString());

  // Verifico que todos los campos estén completos y que el precio sea un número válido
  if (
    !this.libroEditando.titulo ||
    !this.libroEditando.autor ||
    !this.libroEditando.categoria ||
    isNaN(this.libroEditando.precio) ||
    !this.libroEditando.sinopsis ||
    !this.libroEditando.imagen
  ) {
    alert('Por favor, completa todos los campos correctamente.');
    return; // Se detiene la ejecución si falta algún campo
  }

  // --- MODO CREAR ---
  if (this.modoFormulario === 'crear') {
    // Si el usuario está dentro de una categoría, me aseguro de forzar esa categoría aunque el campo no esté visible.
    if (this.categoriaSeleccionada) {
      this.libroEditando.categoria = this.categoriaSeleccionada;
    }

    // Llamo al servicio para crear un nuevo libro con los datos del formulario.
    this.librosService.crearLibro(this.libroEditando).subscribe({
      next: (nuevoLibro) => {
        // Añado el libro al array general, asignándole el ID que devuelve el backend
        this.libros.push({ ...this.libroEditando!, id: nuevoLibro.id });

        // Reaplico filtros para actualizar la vista.
        this.filtrarLibros();

        // Cierro el formulario.
        this.cancelarFormulario();
      },
      error: () => {
        // Si ocurre un error, se muestra un mensaje.
        alert('Ha ocurrido un error al intentar crear el libro.');
      },
    });

  // --- MODO EDITAR ---
  } else if (this.modoFormulario === 'editar') {
    // Llamo al servicio para actualizar el libro existente con su ID.
    this.librosService.editarLibro(this.libroEditando.id, this.libroEditando).subscribe({
      next: () => {
        // Busco el índice del libro editado dentro del array original.
        const index = this.libros.findIndex(libro => libro.id === this.libroEditando!.id);

        // Verifico si se encontró el libro en el array.
        if (index !== -1) {
          // Si lo encuentro, actualizo sus datos con los nuevos valores del formulario.
          this.libros[index] = { ...this.libroEditando! };
        }

        // Reaplico los filtros para refrescar la vista.
        this.filtrarLibros();

        // Cierro el formulario y limpio las variables.
        this.cancelarFormulario();
      },
      error: () => {
        // Si ocurre un error al actualizar, se muestra un mensaje.
        alert('Ha ocurrido un error al intentar actualizar el libro.');
      }
    });
  }
}
}
