// Importo lo necesario para que el componente funcione correctamente.
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

// Importo el servicio que ya tengo creado para gestionar las reservas.
import { ReservaSalonService } from '../../services/reserva-salon.service';

@Component({
  selector: 'app-admin-reserva-salon',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-reserva-salon.component.html',
  styleUrls: ['./admin-reserva-salon.component.css']
})
export class AdminReservaSalonComponent implements OnInit {

  // Creo esta lista para almacenar todas las reservas que vienen del backend.
  reservas: any[] = [];

  // Creo esta variable para mostrar un mensaje si no hay reservas en la base de datos.
  sinReservas: boolean = false;

  // Inyecto el servicio que me permite comunicarme con el backend para obtener o modificar reservas.
  constructor(private reservaService: ReservaSalonService) {}

  // Cuando el componente se cargue por primera vez, llamo a la función que trae todas las reservas.
  ngOnInit(): void {
    this.cargarReservas(); // Llamo a esta función en cuanto se inicie la vista.
  }

  // Creo esta función para cargar todas las reservas almacenadas en la base de datos.
  cargarReservas(): void {
    this.reservaService.obtenerTodasReservas().subscribe({
      next: (reservas) => {
        this.reservas = reservas; // Guardo las reservas en la variable local.
        this.sinReservas = reservas.length === 0; // Si no hay reservas, activo el mensaje correspondiente.
      },
      error: (error) => {
        // Si ocurre un error al traer los datos, lo muestro por consola para poder revisarlo.
        console.error('Error al obtener reservas:', error);
      }
    });
  }

  // Creo esta función para permitir al admin cambiar el estado de una reserva (por ejemplo: confirmada o cancelada).
  actualizarEstado(id_reserva: number, nuevoEstado: string): void {
    // Verifico si el usuario realmente quiere hacer este cambio antes de proceder.
    const confirmar = window.confirm(`¿Estás segura/o de que quieres marcar esta reserva como "${nuevoEstado}"?`);

    // Si el usuario confirma, llamo al backend para hacer la actualización.
    if (confirmar) {
      this.reservaService.actualizarEstadoReserva(id_reserva, nuevoEstado).subscribe({
        next: () => {
          // Si todo va bien, vuelvo a cargar las reservas para ver el nuevo estado actualizado.
          this.cargarReservas();
        },
        error: (error) => {
          // Si ocurre un error, lo muestro por consola.
          console.error('Error al actualizar el estado de la reserva:', error);
        }
      });
    }
  }

  // Creo este método para formatear la hora a HH:MM.
  formatearHora(hora: string): string {
    // Creo una hora tipo Date con una fecha ficticia (PARA MI: obligatorio para que Angular entienda la hora).
    const fecha = new Date(`1970-01-01T${hora}`);
    return fecha.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }


  // Creo este método para formatear el tipo de evento de forma más legible.
  formatearTipoEvento(evento: string): string {
    // Reemplazo los guiones bajos por espacios y lo convierto en formato capitalizado.
    const conEspacios = evento.replace(/_/g, ' ');
    return conEspacios.charAt(0).toUpperCase() + conEspacios.slice(1);
  }
}
