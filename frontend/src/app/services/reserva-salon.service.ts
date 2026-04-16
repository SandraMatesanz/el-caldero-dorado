import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // Importo HttpClient para realizar las peticiones HTTP.
import { Observable } from 'rxjs'; // Importo Observable para manejar respuestas asincrónicas.
import { catchError } from 'rxjs/operators'; // Importo catchError para gestionar errores

@Injectable({
  providedIn: 'root'  // Asegura que el servicio sea accesible en toda la aplicación sin necesidad de importarlo en módulos.
})
export class ReservaSalonService {
  private apiUrl = 'http://localhost:3000/reservas';  // La URL de la API donde gestionamos las reservas (ajusta según tu backend).

  constructor(private http: HttpClient) { }

  // Creo esta función para crear una nueva reserva. Utilizo el método POST para enviar los datos al servidor.
  crearReserva(reserva: { id_usuario: number, nombre: string, telefono: string, fecha_reserva: string, tipo_evento: string, comentario: string, email: string, turno: string, hora_inicio: string, hora_fin: string }): Observable<any> {
    return this.http.post(this.apiUrl, reserva).pipe(
      catchError(error => {
        // Aquí manejo cualquier error que ocurra durante la creación de la reserva.
        console.error('Error al crear reserva:', error);
        // Re-lanzo el error para que se maneje en el componente.
        throw error;
      })
    );
  }

  obtenerFechasOcupadas(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:3000/reservas/fechas');
  }

  // Creo esta función para obtener todas las reservas de un usuario específico. Utilizo el método GET para obtener las reservas asociadas al ID de usuario.
  obtenerReservasPorUsuario(id_usuario: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/cliente/${id_usuario}`).pipe(
      catchError(error => {
        // Si ocurre un error al intentar obtener las reservas, lo registro aquí.
        console.error('Error al obtener reservas del usuario:', error);
        // Re-lanzo el error para que se maneje en el componente.
        throw error;
      })
    );
  }

  // Creo esta función para obtener todas las reservas del salón. Solo los administradores deben tener acceso a esta información.
  obtenerTodasReservas(): Observable<any> {
    return this.http.get(this.apiUrl).pipe(
      catchError(error => {
        // Si hay un error al obtener todas las reservas, lo registro aquí.
        console.error('Error al obtener todas las reservas:', error);
        // Re-lanzo el error para que se maneje en el componente.
        throw error;
      })
    );
  }


  // Creo esta función para permitir que el administrador actualice el estado de una reserva (por ejemplo, a 'confirmada' o 'cancelada').
  actualizarEstadoReserva(id_reserva: number, nuevoEstado: string): Observable<any> {
    // Llamo al backend con método PUT, enviando el nuevo estado.
    return this.http.put(`${this.apiUrl}/${id_reserva}`, { estado: nuevoEstado }).pipe(
      catchError(error => {
        // Si hay un error al actualizar el estado, lo muestro aquí.
        console.error('Error al actualizar estado de la reserva:', error);
        // Re-lanzo el error para que se maneje desde el componente.
        throw error;
      })
    );
  }
}
