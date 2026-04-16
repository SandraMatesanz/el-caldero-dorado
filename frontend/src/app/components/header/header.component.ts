// Importo lo necesario para crear un componente standalone.
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router'; // Para poder redirigir tras cerrar sesión.
import { UsuariosService } from '../../services/usuarios.service'; // El servicio de usuarios.
import { CommonModule } from '@angular/common';
import { CarritoService } from '../../services/carrito.service'; // Importo el servicio del carrito.

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  // Creo estas variables para mostrar el nombre, el rol y el icono del usuario logueado.
  nombreUsuario: string | null = null;
  rolUsuario: string | null = null;
  iconoUsuario: string | null = null;

  // Creo esta variable para almacenar cuántos libros hay actualmente en el carrito.
  cantidadCarrito: number = 0;

  constructor(
    private router: Router,
    private usuariosService: UsuariosService, // Inyecto el servicio que gestiona los datos del usuario.
    private carritoService: CarritoService,   // Inyecto el servicio del carrito para estar suscrita a sus cambios.
    private cdr: ChangeDetectorRef            // Lo uso para forzar la actualización visual si hace falta.
  ) {}

  ngOnInit(): void {
    // Me suscribo al observable usuario$ para reaccionar si el usuario inicia o cierra sesión.
    this.usuariosService.usuario$.subscribe(usuario => {
      if (usuario) {
        // Si hay un usuario logueado, actualizo su nombre, rol e icono correspondiente.
        this.nombreUsuario = usuario.nombre;
        this.rolUsuario = usuario.rol;
        this.iconoUsuario = usuario.rol === 'admin' ? 'icono-baculo-admin.jpg' : 'icono-elfo-cliente.jpg';

        // IMPORTANTE: recargo el carrito porque ahora sí sé qué usuario está logueado.
        const nuevoCarrito = this.carritoService.obtenerCarrito(); // Obtengo el carrito actualizado.
        this.carritoService['carritoSubject'].next(nuevoCarrito);  // Emite el carrito para que todos los componentes lo reciban.
      } else {
        // Si no hay usuario logueado, limpio todos los datos visuales del header.
        this.nombreUsuario = null;
        this.rolUsuario = null;
        this.iconoUsuario = null;
      }

      // Fuerzo que la vista se actualice para reflejar estos cambios.
      this.cdr.detectChanges();
    });

    // Me suscribo al observable carrito$ para mantener actualizada la cantidad de productos en el carrito.
    this.carritoService.carrito$.subscribe((carrito) => {
      // Verifico que el carrito no sea null antes de usar .length, por seguridad.
      this.cantidadCarrito = carrito ? carrito.length : 0;

      // Muestro en consola la cantidad actual para verificar que funciona.
      console.log('Cantidad actual en header:', this.cantidadCarrito);

      // Fuerzo que Angular actualice el DOM en caso de que el cambio no se refleje automáticamente.
      this.cdr.detectChanges();
    });

    /* Llamo a obtenerUsuario() para recuperar el usuario desde localStorage, en caso de que ya estuviera logueado.
       Esto permite que al recargar la página, el nombre y el icono se muestren sin necesidad de volver a iniciar sesión. */
    this.usuariosService.obtenerUsuario();
  }


  // Esta función se ejecuta cuando el usuario hace clic en "Cerrar sesión".
  cerrarSesion(): void {
    // Llamo al servicio de usuarios para cerrar sesión (elimina del localStorage y resetea el estado).
    this.usuariosService.cerrarSesion();

    // Redirijo al usuario a la página de inicio después de cerrar sesión.
    this.router.navigate(['/inicio']);
  }
}
