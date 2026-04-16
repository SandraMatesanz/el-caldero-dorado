// Actualizo el componente para aplicar los cambios: días ocupados + filtrado por turno + validación de horas + estilo de mensajes según tipo.
import { Component } from '@angular/core';
import { ReservaSalonService } from '../../services/reserva-salon.service';
import { UsuariosService } from '../../services/usuarios.service';
/* import { AuthService } from '../../services/auth.service'; */
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BsDatepickerModule, BsDatepickerConfig } from 'ngx-bootstrap/datepicker';

@Component({
  selector: 'app-reserva-salon',
  standalone: true,
  imports: [CommonModule, FormsModule, BsDatepickerModule],
  templateUrl: './reserva-salon.component.html',
  styleUrls: ['./reserva-salon.component.css']
})
export class ReservaSalonComponent {
  tipoEvento: string = ''; // Creo esta variable para almacenar el tipo de evento que selecciona el usuario.
  comentario: string = ''; // Aquí guardo el comentario que describe el evento.
  fechaReserva: Date | null = null; // Esta variable almacena la fecha de la reserva, que luego enviaré como string.
  turno: string = ''; // Guardo si el usuario elige turno de mañana o tarde.
  horaInicio: string = ''; // Aquí va la hora en que empieza la reserva.
  horaFin: string = ''; // Aquí va la hora en que termina la reserva.
  mensaje: string | null = null; // Esta variable almacenará el contenido del mensaje (éxito o error).
  mensajeTipo: 'exito' | 'error' | null = null; // Creo esta variable adicional para definir visualmente si el mensaje es de éxito o error.
  mensajeHoras: string | null = null; // Creo esta variable para mostrar error si la hora de inicio no es anterior a la hora de fin.
  email: string = ''; // Guardo el email del usuario (si está logueado, se autocompleta).
  nombre: string = ''; // Nombre del usuario que realiza la reserva.
  telefono: string = ''; // Teléfono de contacto del usuario.
  isLoggedIn: boolean = false; // Uso esta variable para saber si el usuario está logueado.

  // Creo esta lista para guardar las horas que el usuario puede elegir (según mañana o tarde).
  horasDisponibles: string[] = [];

  // Creo listas fijas con las horas disponibles para cada turno.
  horasManana: string[] = ['09:00', '10:00', '11:00', '12:00', '13:00'];
  horasTarde: string[] = ['16:00', '17:00', '18:00', '19:00'];

  // Creo un objeto para guardar las clases visuales de cada fecha (según reservas).
  fechasConClases: { [fecha: string]: string } = {};

  constructor(
    private reservaSalonService: ReservaSalonService,
    private usuariosService: UsuariosService
  ) {
    // Me suscribo a los cambios del usuario (login o logout) para actualizar datos automáticamente
    this.usuariosService.usuario$.subscribe((user) => {

      // Verifico si el usuario está logueado
      if (user && user.email && user.id) {
        // Si hay usuario válido, actualizo los datos del formulario
        this.isLoggedIn = true;
        this.email = user.email;
        this.nombre = user.nombre;
        this.telefono = user.telefono;
      } else {
        // Si no hay usuario o ya cerró sesión, limpio los datos del formulario
        this.isLoggedIn = false;
        this.email = '';
        this.nombre = '';
        this.telefono = '';
      }
    });

    // Llamo al backend para obtener las fechas ocupadas del calendario
    this.cargarFechasOcupadas();
  }

  // Configuro el calendario para que use el formato deseado y permita clases visuales en los días.
  bsConfig: Partial<BsDatepickerConfig> = {
    dateInputFormat: 'YYYY-MM-DD',
    dateCustomClasses: [],
    customTodayClass: 'dia-hoy'
  };


  hacerReserva(): void {
    // Obtengo el usuario actual desde el servicio
    const user = this.usuariosService.getUser();


    // Verifico si hay sesión activa válida
    if (!this.isLoggedIn || !user || !user.id) {
      this.mensaje = 'Debes iniciar sesión para hacer una reserva.';
      this.mensajeTipo = 'error';
      return; // Se detiene la ejecución si no hay sesión activa válida
    }

    // Verifico si el usuario ha seleccionado una fecha.
    if (!this.fechaReserva) {
      this.mensaje = 'Por favor, selecciona una fecha para la reserva.';
      this.mensajeTipo = 'error';
      return;
    }

    // Verifico si el teléfono tiene exactamente 9 dígitos.
    const telefonoRegex = /^\d{9}$/;
    if (!telefonoRegex.test(this.telefono)) {
      this.mensaje = 'El teléfono debe tener exactamente 9 dígitos.';
      this.mensajeTipo = 'error';
      return;
    }

    // Verifico si el email tiene un formato correcto.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.mensaje = 'Por favor, introduce un email válido.';
      this.mensajeTipo = 'error';
      return;
    }

    // Verifico si las horas seleccionadas son válidas.
    if (!this.validarHoras()) {
      this.mensaje = 'Corrige las horas antes de enviar la reserva.';
      this.mensajeTipo = 'error';
      return;
    }

  // Verifico cuántas reservas tiene actualmente este usuario.
  this.reservaSalonService.obtenerReservasPorUsuario(user.id).subscribe(
  (reservas) => {
    // Creo una variable con la fecha actual para comparar con las reservas existentes.
    const hoy = new Date();

    // Filtro solo las reservas que están activas y cuya fecha aún no ha pasado.
    const reservasActivas = reservas.filter((r: any) => {
      const fecha = new Date(r.fecha_reserva);
      return r.estado !== 'cancelada' && fecha > hoy; // Verifico si el estado NO es 'cancelada' y si la fecha es posterior a hoy.
    });

    // Verifico si el usuario ya tiene 2 reservas activas futuras.
    if (reservasActivas.length >= 2) {
      this.mensaje = 'Ya tienes 2 reservas activas. No puedes realizar más.';
      this.mensajeTipo = 'error';
      return; // Se detiene la ejecución si ya tiene el máximo de reservas activas.
    }

    // Creo el objeto que voy a enviar al backend.
    const reserva: Reserva = {
      id_usuario: user.id,
      nombre: this.nombre,
      telefono: this.telefono,
      tipo_evento: this.tipoEvento,
      comentario: this.comentario,
      fecha_reserva: this.fechaReserva!.toISOString().split('T')[0],
      email: this.email,
      turno: this.turno,
      hora_inicio: this.horaInicio,
      hora_fin: this.horaFin,
    };

    // Envío la reserva al backend.
    this.reservaSalonService.crearReserva(reserva).subscribe(
      (response) => {
        this.mensaje = 'Reserva realizada con éxito.';
        this.mensajeTipo = 'exito';
        // Limpio los campos del formulario tras reservar.
        this.tipoEvento = '';
        this.comentario = '';
        this.fechaReserva = null;
        this.nombre = '';
        this.telefono = '';
        this.turno = '';
        this.horaInicio = '';
        this.horaFin = '';
        this.horasDisponibles = [];
        this.mensajeHoras = null;
      },
      (error) => {
        this.mensaje =
          'Hubo un error al realizar la reserva. Intenta de nuevo.';
        this.mensajeTipo = 'error';
      }
    );
  },
  (error) => {
    this.mensaje = 'No se pudo verificar cuántas reservas tienes. Intenta más tarde.';
    this.mensajeTipo = 'error';
  }
);

  }


  // Esta función consulta al backend las fechas con reservas y les aplica colores.
  cargarFechasOcupadas(): void {
    this.reservaSalonService.obtenerFechasOcupadas().subscribe(
      (fechas: any[]) => {
        this.fechasConClases = {};
        const clasesVisuales: { date: Date; classes: string[] }[] = [];

        fechas.forEach((f) => {
          const fecha = new Date(f.fecha_reserva);
          fecha.setHours(0, 0, 0, 0);

          if (fecha instanceof Date && !isNaN(fecha.getTime())) {
            const pendientes = parseInt(f.pendientes || '0');
            const confirmadas = parseInt(f.confirmadas || '0');
            const total = parseInt(f.total || '0');

            let clase = '';
            if (total === 0) {
              clase = 'dia-libre';
            } else if (pendientes > 0) {
              clase = 'dia-pendiente';
            } else if (confirmadas === 1) {
              clase = 'dia-parcial';
            } else if (confirmadas >= 2) {
              clase = 'dia-completo';
            }

            const clave = fecha.toISOString().split('T')[0];
            this.fechasConClases[clave] = clase;
            clasesVisuales.push({ date: fecha, classes: [clase] });
          }
        });

        this.bsConfig = {
          ...this.bsConfig,
          dateCustomClasses: clasesVisuales
        };
      },
      (error) => {
        console.error('Error al cargar las fechas ocupadas:', error);
      }
    );
  }

  // Esta función se llama para aplicar estilos visuales a cada día del calendario.
  getClasePersonalizada(date: Date): string {
    const clave = date.toISOString().split('T')[0];
    return this.fechasConClases[clave] || '';
  }

  // Esta función se ejecuta cada vez que el usuario cambia el turno.
  actualizarHoras(): void {
    // Verifico si el turno es mañana o tarde y actualizo la lista de horas.
    if (this.turno === 'mañana') {
      this.horasDisponibles = this.horasManana;
    } else if (this.turno === 'tarde') {
      this.horasDisponibles = this.horasTarde;
    } else {
      this.horasDisponibles = [];
    }

    // Verifico si la hora de inicio y fin todavía son válidas con el nuevo turno.
    if (!this.horasDisponibles.includes(this.horaInicio)) {
      this.horaInicio = '';
    }
    if (!this.horasDisponibles.includes(this.horaFin)) {
      this.horaFin = '';
    }
  }

  // Verifico si la hora de inicio es anterior a la de fin. Si no, muestro error.
  validarHoras(): boolean {
    if (this.horaInicio && this.horaFin) {
      const [hInicio, mInicio] = this.horaInicio.split(':').map(Number);
      const [hFin, mFin] = this.horaFin.split(':').map(Number);

      const minutosInicio = hInicio * 60 + mInicio;
      const minutosFin = hFin * 60 + mFin;

      // Verifico si el inicio es posterior o igual a la hora de fin.
      if (minutosInicio >= minutosFin) {
        this.mensajeHoras = 'La hora de inicio debe ser anterior a la hora de fin.';
        return false;
      } else {
        this.mensajeHoras = null;
        return true;
      }
    }

    // Si aún no hay horas seleccionadas, no se valida.
    return true;
  }
}

// Declaro esta interfaz para asegurarme de que el objeto reserva tenga todos los datos necesarios.
interface Reserva {
  id_usuario: number;
  nombre: string;
  telefono: string;
  tipo_evento: string;
  comentario: string;
  fecha_reserva: string;
  email: string;
  turno: string;
  hora_inicio: string;
  hora_fin: string;
}
