// Importo lo necesario para que este componente funcione de forma independiente.
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Importo el servicio que acabo de crear para gestionar los mensajes del formulario de contacto.
import { ContactoService, MensajeContacto } from '../../services/contacto.service';

@Component({
  selector: 'app-admin-contacto',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-contacto.component.html',
  styleUrls: ['./admin-contacto.component.css']
})
export class AdminContactoComponent implements OnInit {

  // Creo esta lista para guardar los mensajes que vienen del backend.
  mensajes: MensajeContacto[] = [];

  // Creo esta variable para almacenar el texto que el usuario escriba en la barra de búsqueda.
  terminoBusqueda: string = '';

  // Creo esta variable para mostrar un mensaje si no se encuentran resultados.
  sinResultados: boolean = false;

  // Inyecto el servicio de contacto que me permite comunicarme con el backend.
  constructor(private contactoService: ContactoService) {}

  // Cuando el componente se cargue por primera vez, obtengo todos los mensajes del backend.
  ngOnInit(): void {
    this.cargarMensajes(); // Llamo a esta función para traer todos los mensajes.
  }

  // Creo esta función para cargar todos los mensajes sin filtro.
  cargarMensajes(): void {
    this.contactoService.obtenerMensajes().subscribe({
      next: (mensajes) => {
        this.mensajes = mensajes; // Guardo los mensajes en la variable local.
        this.sinResultados = mensajes.length === 0; // Verifico si no hay resultados.
      },
      error: (error) => {
        console.error('Error al obtener los mensajes:', error); // Muestro el error en consola si ocurre algo.
      }
    });
  }


  // Creo esta función para eliminar un mensaje concreto por su ID.
  eliminarMensaje(id: number): void {
    // Verifico si el usuario realmente quiere eliminarlo antes de hacer nada.
    const confirmacion = window.confirm('¿Estás segura/o de que quieres eliminar este mensaje?');

    // Si el usuario confirma la eliminación, continuo con la llamada al backend.
    if (confirmacion) {
      this.contactoService.eliminarMensaje(id).subscribe({
        next: () => {
          /* En lugar de volver a cargar todos los mensajes (lo que hace scroll hacia arriba), elimino directamente el mensaje del array actual
           para mantener la posición de scroll. */
          this.mensajes = this.mensajes.filter(mensaje => mensaje.id !== id);

          // Verifico si, después de eliminar, la lista se ha quedado vacía. Si es así, activo el mensaje de "no hay resultados".
          this.sinResultados = this.mensajes.length === 0;
        },
        error: (error) => {
          // Si ocurre un error al intentar eliminar, lo muestro en consola para poder revisarlo.
          console.error('Error al eliminar el mensaje:', error);
        }
      });
    }
  }


  // Creo esta función para buscar mensajes por nombre, email o tipo.
  buscarMensajes(): void {
    // Verifico si el campo de búsqueda está vacío.
    if (this.terminoBusqueda.trim() === '') {
      // Si no hay búsqueda, vuelvo a cargar todos los mensajes.
      this.cargarMensajes();
      return;
    }

    // Si hay un término de búsqueda, llamo al servicio para filtrar.
    this.contactoService.buscarMensajes(this.terminoBusqueda).subscribe({
      next: (resultados) => {
        this.mensajes = resultados; // Guardo los resultados obtenidos.
        this.sinResultados = resultados.length === 0; // Verifico si la búsqueda no devuelve nada.
      },
      error: (error) => {
        console.error('Error al buscar mensajes:', error); // Muestro cualquier error que ocurra.
      }
    });
  }


    // Creo esta variable para saber en qué página estoy (empiezo en la página 1).
    paginaActual: number = 1;

    // Creo esta variable para definir cuántos mensajes quiero mostrar por página.
    mensajesPorPagina: number = 5;

    // Hago accesible el objeto Math para usarlo en el HTML
    Math = Math;


    // Esta función calcula y devuelve solo los mensajes que deben mostrarse en la página actual.
    get mensajesPaginados(): MensajeContacto[] {
      // Calculo desde qué índice debo empezar a cortar el array.
      const inicio = (this.paginaActual - 1) * this.mensajesPorPagina;

      // Calculo hasta qué índice debo cortar.
      const fin = inicio + this.mensajesPorPagina;

      // Devuelvo solo la porción del array que corresponde a la página actual.
      return this.mensajes.slice(inicio, fin);
    }


    // Creo esta función para pasar a la página anterior.
    paginaAnterior(): void {
      if (this.paginaActual > 1) {
        this.paginaActual--;
      }
    }


    // Creo esta función para avanzar a la página siguiente.
    paginaSiguiente(): void {
      // Verifico si aún quedan mensajes más allá de la página actual.
      if (this.paginaActual < Math.ceil(this.mensajes.length / this.mensajesPorPagina)) {
        this.paginaActual++;
      }
    }

}
