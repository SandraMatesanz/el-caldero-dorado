import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// Importo el servicio que creé para conectar el front con el backend y también la interfaz Libro para que sepa qué campos tiene cada uno.
import { LibrosService, Libro } from '../../services/libros.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [
    CommonModule,    // Importo funcionalidades básicas de Angular (como *ngFor, *ngIf...).
    RouterModule     // Por si quiero usar routerLink más adelante.
  ],
  templateUrl: './inicio.component.html',
  styleUrls: ['./inicio.component.css']
})
export class InicioComponent implements OnInit {

  // Creo una variable donde guardo todos los libros que me devuelve el backend.
  librosTodos: Libro[] = [];

  // Aquí guardo solo los libros que quiero mostrar como los más populares (los que he elegido por ID).
  librosPopulares: Libro[] = [];

  // Inyecto el servicio que me permite hacer la petición HTTP y traerme los libros.
  constructor(private librosService: LibrosService) {}

  // Esta función se ejecuta cuando se carga el componente (como un "al iniciar").
  ngOnInit(): void {
    // Llamo a la función que me trae todos los libros desde el backend.
    this.librosService.cargarLibros().subscribe((libros) => {
      this.librosTodos = libros;

      // Lista de los IDs de los libros que quiero destacar como populares.
      const idsPopulares = [134, 135, 137, 150, 159, 178, 179, 188, 193, 206, 219, 227, 248, 249];

      // Filtro todos los libros y me quedo solo con los que están en esa lista de IDs.
      this.librosPopulares = this.librosTodos.filter(libro => idsPopulares.includes(libro.id));
    });
  }
}
