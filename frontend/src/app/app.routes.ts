// Importo el tipo Routes para definir las rutas que usará mi aplicación.
import { Routes } from '@angular/router';

// Importo los componentes de cada página que quiero usar en el enrutador.
import { InicioComponent } from './pages/inicio/inicio.component';
import { CatalogoComponent } from './pages/catalogo/catalogo.component';
import { ContactoComponent } from './pages/contacto/contacto.component';
import { DetalleLibroComponent } from './pages/detalle-libro/detalle-libro.component';
import { LoginRegistroComponent } from './pages/login-registro/login-registro.component';
import { ReservaSalonComponent } from './pages/reserva-salon/reserva-salon.component';
import { CarritoComponent } from './pages/carrito/carrito.component';


// Importo el nuevo componente para los componentes del administrador.
import { AdminCatalogoComponent } from './pages/admin-catalogo/admin-catalogo.component';
import { AdminContactoComponent } from './pages/admin-contacto/admin-contacto.component';
import { AdminReservaSalonComponent } from './pages/admin-reserva-salon/admin-reserva-salon.component';


// Aquí defino todas las rutas de mi proyecto.
export const routes: Routes = [
  // Si no se pone ninguna ruta, redirijo automáticamente a "inicio".
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },

  // Esta es la ruta para la página de inicio.
  { path: 'inicio', component: InicioComponent },

  // Esta es la ruta para la página del catálogo visible por los clientes.
  { path: 'catalogo', component: CatalogoComponent },

  // Esta es la ruta para la vista de catálogo del administrador.
  { path: 'admin/catalogo', component: AdminCatalogoComponent },

  // Esta es la ruta para la página de contacto.
  { path: 'contacto', component: ContactoComponent },

  // Esta es la ruta para el panel de mensajes del formulario de contacto del ADMIN.
  { path: 'admin/contacto', component: AdminContactoComponent },

  // Esta es la ruta para ver los detalles de un libro específico usando su ID.
  { path: 'libros/:id', component: DetalleLibroComponent },

  // Esta es la ruta para la página de login y registro.
  { path: 'login', component: LoginRegistroComponent },

  // Esta es la ruta para la página de la reserva del salón.
  { path: 'reserva-salon', component: ReservaSalonComponent },

  // Esta es la ruta para la página de gestión de reservas del salón (ADMIN).
  { path: 'admin/reservas', component: AdminReservaSalonComponent },

  // Esta es la ruta para la página del carrito, donde el usuario podrá ver los libros que ha añadido.
  { path: 'carrito', component: CarritoComponent },

  // Esta ruta es un comodín: si el usuario pone algo raro, lo mando a inicio.
  { path: '**', redirectTo: 'inicio' }
];
