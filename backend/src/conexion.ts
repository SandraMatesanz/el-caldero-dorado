// Importamos el paquete mysql2 que nos permitirá trabajar con la base de datos MySQL.
import mysql from "mysql2";

// Creamos la conexión a la base de datos usando los datos necesarios (host, usuario, contraseña y la base de datos).
const conexion = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  //database: 'libreria_db'
});

// Nos conectamos al servidor de MySQL y creamos la base de datos si no existe.
conexion.connect((err) => {
  if (err) {
    console.error("Error al conectarse con la Base de Datos:", err); // Si no se puede conectar, mostramos el error.
  } else {
    console.log("Conexión exitosa con la Base de Datos");

    // Si la conexión es exitosa, verificamos si la base de datos 'libreria_db' existe. Si no, la creamos.
    const crearBDLibreria = "CREATE DATABASE IF NOT EXISTS libreria_db";

    conexion.query(crearBDLibreria, (err) => {
      if (err) {
        console.error("Error al crear la base de datos:", err); // Si hay un error al crear la base de datos, lo mostramos.
      } else {
        console.log("Base de datos libreria_db creada o ya existe.");

        // Nos conectamos a la base de datos 'libreria_db' para realizar operaciones.
        conexion.changeUser({ database: "libreria_db" }, (err) => {
          if (err) {
            console.error("Error al cambiar a la base de datos:", err); // Si no podemos cambiar a la base de datos, lo mostramos.
          } else {
            console.log("Conexión exitosa a la base de datos libreria_db");

            // Creamos la tabla 'libros' según el esquema proporcionado. Añadimos las columnas según el modelo de datos.
            const crearTablaLibros = `
                CREATE TABLE IF NOT EXISTS libros (
                  id INT AUTO_INCREMENT PRIMARY KEY,     
                  titulo VARCHAR(255) NOT NULL,        
                  autor VARCHAR(255) NOT NULL,          
                  categoria VARCHAR(100) NOT NULL,     
                  precio DECIMAL(10, 2),                 
                  imagen VARCHAR(255),                   
                  sinopsis TEXT                         
                )
              `;

                // Ejecutamos la consulta para crear la tabla 'libros'. Verificamos si existen errores o si se ha creado correctamente.
                conexion.query(crearTablaLibros, (err) => {
                  if (err) {
                    console.error("Error al crear la tabla libros:", err); // Si hay un error al crear la tabla, lo mostramos.
                  } else {
                    console.log("Tabla libros creada o ya existe."); // Si la tabla ya existe o se crea con éxito, lo informamos.
                  }
            });

            // Creamos la tabla 'contactos' con los campos definidos
            const crearTablaContactos = `
                CREATE TABLE IF NOT EXISTS contactos (
                  id INT AUTO_INCREMENT PRIMARY KEY,
                  nombre VARCHAR(100) NOT NULL,
                  email VARCHAR(100) NOT NULL,
                  tipo ENUM('Sugerencia', 'Consulta', 'Problema con un envío', 'Propuesta de colaboración', 'Otros') NOT NULL,
                  mensaje TEXT NOT NULL,
                  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
              `;

                // Ejecutamos la consulta para crear la tabla 'contactos'. Verificamos si existen errores o si se ha creado correctamente.
                conexion.query(crearTablaContactos, (err) => {
                  if (err) {
                    console.error("Error al crear la tabla contactos:", err); // Si hay un error al crear la tabla, lo mostramos.
                  } else {
                    console.log("Tabla contactos creada o ya existe."); // Si la tabla ya existe o se crea con éxito, lo informamos.
                  }
            });

            // Creamos la tabla 'usuarios' para el registro y el login.
            const crearTablaUsuarios = `
                CREATE TABLE IF NOT EXISTS usuarios (
                  id INT AUTO_INCREMENT PRIMARY KEY,
                  nombre VARCHAR(100) NOT NULL,
                  email VARCHAR(100) NOT NULL UNIQUE,
                  telefono VARCHAR(20),
                  password VARCHAR(255) NOT NULL,
                  rol ENUM('cliente', 'admin') DEFAULT 'cliente',
                  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
              `;

                // Ejecutamos la consulta para crear la tabla 'usuarios'. Verificamos si existen errores o si se ha creado correctamente.
                conexion.query(crearTablaUsuarios, (err) => {
                  if (err) {
                    console.error("Error al crear la tabla usuarios:", err); // Si hay un error al crear la tabla, lo mostramos.
                  } else {
                    console.log("Tabla usuarios creada o ya existe."); // Si la tabla ya existe o se crea con éxito, lo informamos.
                  }
            });  

            // Creo la consulta para crear la tabla 'reservas' con los nuevos campos de turno y hora_inicio.
            const crearTablaReservas = `
                CREATE TABLE IF NOT EXISTS reservas (
                  id_reserva INT AUTO_INCREMENT PRIMARY KEY,
                  id_usuario INT NOT NULL,
                  nombre VARCHAR(100) NOT NULL,
                  telefono VARCHAR(20) NOT NULL,
                  fecha_reserva DATE NOT NULL,
                  tipo_evento ENUM(
                    'club_lectura', 
                    'presentacion_libro', 
                    'taller_literario', 
                    'taller_manualidades', 
                    'charla_tematica', 
                    'otros'
                  ) NOT NULL,
                  comentario TEXT NOT NULL,
                  estado ENUM('pendiente', 'confirmada', 'cancelada') DEFAULT 'pendiente',
                  email VARCHAR(255) NOT NULL,
                  turno ENUM('mañana', 'tarde') NOT NULL,
                  hora_inicio TIME NOT NULL,
                  hora_fin TIME NOT NULL,
                  FOREIGN KEY (id_usuario) REFERENCES usuarios(id),
                  UNIQUE (fecha_reserva, turno, hora_inicio)  
                )
                `;

                // Ejecutamos la consulta para crear la tabla 'reservas'.
                conexion.query(crearTablaReservas, (error, resultados) => {
                if (error) {
                  console.error("Error al crear la tabla reservas:", error); // Si hay un error al crear la tabla, lo mostramos.
                } else {
                  console.log("Tabla reservas creada o ya existente"); // Si la tabla ya existe o se crea con éxito, lo informamos.
                }
                });

                      }
                    });
                  }
                });
              }
            });

// Exportamos la conexión para poder usarla en otros archivos.
export default conexion;
