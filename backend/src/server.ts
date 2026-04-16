// Importo lo necesario para trabajar con Express y las peticiones HTTP.
import express, { Request, Response } from 'express'; // Express para crear el servidor y Request/Response para tipar las rutas.
//import bodyParser from 'body-parser'; // body-parser es necesario para poder analizar las peticiones JSON.
import path from 'path'; // Importo path para manejar rutas de archivos.
import fs from 'fs'; // Necesario para leer archivos
import { ResultSetHeader } from 'mysql2';
// Importo el middleware CORS, que me permite aceptar peticiones desde otro dominio (por ejemplo, del frontend Angular que corre en otro puerto).
import cors from 'cors'; 
import bcrypt from 'bcrypt'; // Librería para cifrar contraseñas.


// Importamos la conexión a la base de datos desde el archivo 'conexion.ts'.
import conexion from './conexion';

// Creo una instancia de la aplicación Express.
const app = express();
const port = 3000; // Defino el puerto en el que el servidor va a escuchar. Llamamos a 'express.static' permite a Express servir archivos estáticos. 

// Uso un middleware para permitir conexiones entre dominios (CORS), como entre el frontend (localhost:4200) y backend (localhost:3000).
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'], 
  credentials: true, // Permitir credenciales.
  optionsSuccessStatus: 200 // Para navegadores antiguos.
}));

// Configuro un middleware (procesador intermedio) para servir archivos estáticos (como imágenes) desde la carpeta 'public'.
app.use('/imagenes', express.static(path.join(__dirname, '../public/imagenes')));


// Configuro un middleware (procesador intermedio) para manejar peticiones JSON (express.json() se encarga de convertir el cuerpo de las peticiones en formato JSON).
app.use(express.json()); 


// --- SUBIR JSON A BD --- Ruta que uso para cargar libros desde un archivo JSON a la base de datos.
app.post('/libros/cargar', (req: Request, res: Response) => {

  // Leo el archivo libros.json que está en la carpeta 'public'.
  fs.readFile(path.join(__dirname, '../public/libros.json'), 'utf8', (err, data) => {
    
    // Si hay error al leer el archivo, lo muestro y devuelvo error 500.
    if (err) {
      console.error('Error al leer el archivo JSON:', err);
      return res.status(500).send('Error al leer el archivo JSON');
    }

    // Convierto el contenido del archivo en un objeto y accedo al array de libros.
    const json = JSON.parse(data);
    const libros = json.libros;

    // Recorro cada libro del array y lo inserto en la base de datos.
    libros.forEach((libro: any) => {
      // Extraigo los datos del libro del objeto.
      const { Titulo, Autor, Categoria, Imagen, Sinopsis } = libro;
      const Precio = parseFloat((libro.Precio || "0").replace(/[^\d.,]/g, '').replace(',', '.')) || 0;

      // Consulta preparada: uso ? como placeholders para los valores.
      const insertarLibroQuery = `
        INSERT INTO libros (titulo, autor, categoria, precio, imagen, sinopsis) 
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      // Array con los valores que se van a insertar en el mismo orden.
      const valores = [Titulo, Autor, Categoria, Precio, Imagen, Sinopsis];
      
      // Ejecuto la consulta segura usando los valores del array.
      conexion.query(insertarLibroQuery, valores, (error, datos) => {
        if (error) {
          // Si hay error al insertar, lo muestro en consola.
          console.error('Error al insertar libro:', error);
        } else {
          // Registro los datos devueltos si la inserción fue correcta.
          console.log('Libro insertado:', datos);
        }
      });
    });

    // Envío respuesta al cliente indicando que se cargaron los libros.
    res.send('Libros insertados correctamente en la base de datos');
  });
});




// --- VER TODOS LOS LIBROS --- Definimos la ruta para obtener todos los libros desde la base de datos mediante una solicitud GET a '/libros'.
app.get('/libros', (req: Request, res: Response) => {
  const sqlQuery = 'SELECT * FROM libros';  // Consulta SQL para obtener todos los registros (libros) de la tabla 'libros'.
  
  // Usamos la conexión a la base de datos para ejecutar la consulta SQL.
  conexion.query(sqlQuery, (error, datos) => {
    if (error) {
      console.error('Error al obtener los libros:', error);  // Si ocurre un error, lo mostramos en la consola.
      res.status(500).send('Error interno del servidor');  // Respondemos con un error 500 si algo salió mal con la consulta.
    } else {
      res.json(datos);  // Si la consulta es exitosa, respondemos con los resultados (libros) en formato JSON.
    }
  });
});



// --- FILTROS DE BÚSQUEDA --- Ruta para filtrar libros por título o autor desde la base de datos.
app.get('/libros/buscar', async (req: Request, res: Response): Promise<void> => {

  // Extraigo el texto de búsqueda desde los parámetros de la URL (?q=palabra). Uso 'as string' para asegurar el tipo, aunque con el operador '?' podría ser undefined.
  const textoBusqueda = req.query.q as string;

  // Si no se escribió nada en la barra de búsqueda, devuelvo un mensaje.
  if (!textoBusqueda || textoBusqueda.trim() === '') {
    res.status(400).send("¡Oops! Parece que se te ha olvidado escribir algo...");
    return; // Detengo la ejecución.
  }

  // Creo la consulta SQL que buscará coincidencias en título o autor (sin distinción entre mayúsculas y minúsculas). Uso LOWER() para hacer la búsqueda case-insensitive.
  const consulta = `
    SELECT * FROM libros
    WHERE LOWER(titulo) LIKE ? OR LOWER(autor) LIKE ?
  `;

  // Agrego los comodines (%) para que busque el texto en cualquier parte del campo y convierto a minúsculas para que coincida con el LOWER() de la consulta.
  const valorBusqueda = `%${textoBusqueda.toLowerCase()}%`;

  try {
    // Hago la consulta a la BD usando promesas. La desestructuración [resultados] extrae solo la posición 0 (resultados) del array devuelto por la consulta.
    // conexion.promise() convierte los callbacks tradicionales en promesas, esto permite usar async/await para que el código esté más limpio. El 'await' pausa la ejecución hasta que la promesa se resuelva.
    // 1.El primer [valorBusqueda] reemplaza al primer `?` para TITULO. 2.El segundo [valorBusqueda] reemplaza al segundo `?` para AUTOR.
    const [resultados] = await conexion.promise().query(consulta, [valorBusqueda, valorBusqueda]);

    // Devuelvo los resultados como respuesta en formato JSON.
    res.json(resultados);

  } catch (error) {
    // Si hay algún error en la consulta, lo capturo aquí
    console.error('Error al realizar la búsqueda:', error);
    res.status(500).send('Error interno del servidor');
  }
});




// --- VER LIBROS POR SU ID --- Ruta para obtener un libro por su ID (por ejemplo, /libros/5)
app.get('/libros/:id', (req: Request, res: Response) => {
  // Capturo el parámetro de la URL que representa el ID del libro.
  const id = req.params.id;

  // Consulta SQL preparada para obtener un libro según su ID.
  const sqlQuery = 'SELECT * FROM libros WHERE id = ?';

  // Ejecuto la consulta pasando el ID como valor. 
  conexion.query(sqlQuery, [id], (error, datos: any[]) => {        // Esto (datos: any[]) le dice a TypeScript que trate los datos como un array, para que posteriormente podamos hacer datos.length y datos[0].

    // Si hay error en la consulta, lo muestro y devuelvo error 500.
    if (error) {
      console.error('Error al obtener el libro por ID:', error);
      res.status(500).send('Error interno del servidor');
    } else {
      if (datos.length === 0) {
        // Si no se encontró ningún libro con ese ID, se muestra un mensaje indicándolo.
        res.status(404).send('Libro no encontrado');
      } else {
        // Si se encontró el libro, lo devuelvo como JSON.
        res.json(datos[0]);
      }
    }
  });
});



// --- INTRODUCIR UN NUEVO LIBRO COMO ADMIN --- Ruta para insertar un libro nuevo.
app.post('/libros', (req: Request, res: Response): void => {

  // Extraigo los datos del cuerpo de la petición (vienen en formato JSON que se manda desde Postman o el frontend).
  const { titulo, autor, categoria, precio, imagen, sinopsis } = req.body;

  // PRUEBA.
  console.log('Datos recibidos en /libros:', req.body);

  // Compruebo que estén todos los campos necesarios antes de guardar el libro.
  if (!titulo || !autor || !categoria || isNaN(precio) || !imagen || !sinopsis) {
    res.status(400).send('Faltan campos obligatorios o el precio no es válido');
    return;
  }  

  // Preparo la consulta SQL para insertar el libro (uso ? para evitar inyecciones).
  const insertarLibroQuery = `
    INSERT INTO libros (titulo, autor, categoria, precio, imagen, sinopsis) 
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  // Organizo los valores en el mismo orden que aparecen en la consulta.
  const valores = [titulo, autor, categoria, precio, imagen, sinopsis];

  // Hago la consulta a la base de datos para insertar el libro.
  conexion.query<ResultSetHeader>(insertarLibroQuery, valores, (error, datos) => {
    if (error) {
      // Si hay algún problema al guardar, lo muestro en consola.
      console.error('Error al insertar el libro:', error);
      res.status(500).send('Error al insertar el libro');
    } else {
      // Si todo va bien, devuelvo el ID del nuevo libro insertado.
      res.status(201).json({ id: datos.insertId, ...req.body });
    }
  });
}); 




// --- ACTUALIZAR LIRBO EXISTENTE --- Ruta para actualizar un libro existente por su ID.
app.put('/libros/:id', (req: Request, res: Response): void => {

  // Capturo el ID del libro desde la URL (por ejemplo, /libros/5).
  const id = req.params.id;

  // Extraigo los nuevos datos del cuerpo de la petición (JSON que se manda desde Postman o el frontend).
  const { titulo, autor, categoria, precio, imagen, sinopsis } = req.body;

  // PRUEBA
  console.log('Datos recibidos en PUT /libros/:id:', req.body);

  // Verifico que todos los campos necesarios estén presentes (si falta alguno, no seguimos).
  if (!titulo || !autor || !categoria || isNaN(precio) || !imagen || !sinopsis) {
    res.status(400).send('Faltan campos obligatorios o el precio no es válido');
    return;
  }  

  // Creo la consulta SQL para actualizar el libro. Uso ? para evitar inyecciones.
  const actualizarLibroQuery = `
    UPDATE libros 
    SET titulo = ?, autor = ?, categoria = ?, precio = ?, imagen = ?, sinopsis = ?
    WHERE id = ?
  `;

  // Organizo los valores en el mismo orden en que aparecen los signos ? de la consulta.
  const valores = [titulo, autor, categoria, precio, imagen, sinopsis, id];

  // Ejecuto la consulta pasando los valores.
  conexion.query(actualizarLibroQuery, valores, (error, resultado) => {
    if (error) {
      // Si hay un error al hacer la consulta, lo mostramos por consola.
      console.error('Error al actualizar el libro:', error);
      res.status(500).send('Error al actualizar el libro');
    } else {
      // Si no se modificó ninguna fila, significa que no había ningún libro con ese ID.
      if ((resultado as ResultSetHeader).affectedRows === 0) {
        res.status(404).send('No se encontró un libro con ese ID');
      } else {
        // Si todo fue bien, mandamos una respuesta indicando que se actualizó correctamente.
        res.status(200).json({ mensaje: `Libro con ID ${id} actualizado correctamente` });
      }
    }
  });
});



// --- ELIMINAR LIBRO POR SU ID --- Ruta para eliminar un libro por su ID (por ejemplo, /libros/5)
app.delete('/libros/:id', (req: Request, res: Response): void => {
  // Extraigo el ID del libro desde la URL
  const id = req.params.id;

  // Preparo la consulta SQL para eliminar el libro
  const eliminarLibroQuery = 'DELETE FROM libros WHERE id = ?';

  // Ejecuto la consulta pasando el ID como parámetro.
  conexion.query(eliminarLibroQuery, [id], (error, resultado) => {
    // Si hay error, lo muestro en consola, muestro un mensaje y devuelvo un 500.
    if (error) {
      console.error('Error al eliminar el libro:', error);
      res.status(500).send('Error al eliminar el libro');
    } else {
      // Si no se encontró ningún libro con ese ID, muestro un mensaje avisandolo y devuelvo un 404.
      if ((resultado as ResultSetHeader).affectedRows === 0) {
        res.status(404).send('Libro no encontrado');
      } else {
        // En caso de que se elimine correctamente, mostraremos el siguiente mensaje.
        res.status(200).json({ mensaje: `Libro con ID ${id} eliminado correctamente` });
      }
    }
  });
});


// --- FORMULARIO DE CONTACTO --- Ruta para recibir los mensajes enviados desde el formulario del usuario.
app.post('/contacto', (req: Request, res: Response): void => {
  // Extraigo los datos que el usuario ha enviado desde el formulario en el frontend.
  const { nombre, email, tipo, mensaje } = req.body;

  // Compruebo que el usuario haya rellenado todos los campos antes de guardar el mensaje.
  if (!nombre || !email || !tipo || !mensaje) {
    res.status(400).json({ 
      success: false,
      message: 'Faltan campos obligatorios'
    });
    return;
  }

  // Mapeo de valores frontend a valores de BD
  const mapTipo: Record<string, string> = {
    'consulta': 'Consulta',
    'sugerencia': 'Sugerencia',
    'problema': 'Problema con un envío',
    'colaboracion': 'Propuesta de colaboración',
    'otros': 'Otros'
  };

  // Obtener el valor mapeado o usar 'Otros' como valor por defecto
  const tipoBD = mapTipo[tipo] || 'Otros';

  // Consulta SQL para insertar el mensaje en la tabla 'contactos'.
  const insertarMensaje = `
    INSERT INTO contactos (nombre, email, tipo, mensaje)
    VALUES (?, ?, ?, ?)
  `;

  // Ejecuto la consulta con los datos que ha rellenado el usuario.
  conexion.query(insertarMensaje, [nombre, email, tipoBD, mensaje], (error, datos) => {
    if (error) {
      // Si hay algún error al guardar, lo muestro en consola y envío un error 500 al cliente.
      console.error('Error al guardar el mensaje de contacto:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    } else {
      // Hacemos un cast explícito a ResultSetHeader para acceder a insertId con seguridad.
      const result = datos as ResultSetHeader;
      
      // Si todo va bien, devuelvo un mensaje de éxito al usuario con más detalles.
      res.status(201).json({
        success: true,
        message: 'Mensaje recibido correctamente',
        data: {
          id: (datos as ResultSetHeader).insertId,
          nombre,
          email,
          tipo: tipoBD
        }
      });
    }
  });
});



// --- VER MENSAJES DE CONTACTO (ADMIN) --- Ruta para obtener todos los mensajes almacenados en la tabla 'contactos'.
app.get('/contactos', (req: Request, res: Response): void => {
  const consulta = 'SELECT * FROM contactos ORDER BY fecha DESC';

  conexion.query(consulta, (error, datos) => {
    if (error) {
      console.error('Error al obtener los mensajes de contacto:', error);
      res.status(500).send('Error interno del servidor');
    } else {
      res.json(datos); // Devuelvo todos los mensajes como JSON
    }
  });
});


// --- FILTRAR MENSAJES DE CONTACTO POR NOMBRE, EMAIL O TIPO (ADMIN)--- Ruta para filtrar mensajes desde el panel de administrador.
app.get('/contactos/buscar', (req: Request, res: Response): void => {
  // Extraigo el texto de búsqueda desde los parámetros de la URL (por ejemplo, ?q=consulta).
  const textoBusqueda = req.query.q as string;

  // Verifico si el texto está vacío o solo contiene espacios.
  if (!textoBusqueda || textoBusqueda.trim() === '') {
    // Si no hay texto válido, se devuelve un error 400.
    res.status(400).send('No se ha escrito ningún término de búsqueda');
    return;
  }

  // Creo la consulta SQL para buscar por nombre, email o tipo (sin distinguir mayúsculas/minúsculas).
  const consulta = `
    SELECT * FROM contactos
    WHERE LOWER(nombre) LIKE ? 
       OR LOWER(email) LIKE ? 
       OR LOWER(tipo) LIKE ?
    ORDER BY fecha DESC
  `;

  // Preparo el valor con comodines para que coincida en cualquier parte del campo.
  const valor = `%${textoBusqueda.toLowerCase()}%`;

  // Ejecuto la consulta pasando el valor de búsqueda para los tres campos.
  conexion.query(consulta, [valor, valor, valor], (error, resultados) => {
    // Verifico si ocurrió un error al hacer la consulta.
    if (error) {
      console.error('Error al buscar mensajes de contacto:', error);
      res.status(500).send('Error interno del servidor');
    } else {
      // Devuelvo los mensajes encontrados como respuesta JSON.
      res.json(resultados);
    }
  });
});


// --- ELIMINAR MENSAJE DE CONTACTO POR SU ID (ADMIN) --- Ruta para eliminar un mensaje específico enviado desde el formulario de contacto.
app.delete('/contactos/:id', (req: Request, res: Response): void => {
  // Capturo el ID del mensaje desde los parámetros de la URL (por ejemplo, /contactos/5).
  const id = req.params.id;

  // Creo la consulta SQL para eliminar el mensaje con ese ID.
  const eliminarMensaje = 'DELETE FROM contactos WHERE id = ?';

  // Ejecuto la consulta pasando el ID como parámetro.
  conexion.query(eliminarMensaje, [id], (error, resultado) => {
    // Verifico si ocurrió algún error durante la consulta.
    if (error) {
      // Si hay error, se muestra por consola y se devuelve un error 500.
      console.error('Error al eliminar el mensaje de contacto:', error);
      res.status(500).send('Error interno del servidor');
    } else {
      // Verifico si no se encontró ningún mensaje con ese ID.
      if ((resultado as ResultSetHeader).affectedRows === 0) {
        res.status(404).send('Mensaje no encontrado');
      } else {
        // Si el mensaje se elimina correctamente, se envía una confirmación.
        res.status(200).json({ mensaje: `Mensaje con ID ${id} eliminado correctamente` });
      }
    }
  });
});



// --- REGISTRAR NUEVO USUARIO --- Ruta para guardar un nuevo usuario en la base de datos con contraseña cifrada.
app.post('/registro', async (req: Request, res: Response): Promise<void> => {
  // Extraigo los datos del cuerpo de la solicitud.
  const { nombre, email, telefono, password, rol } = req.body;

  // Verifico que todos los campos estén presentes.
  if (!nombre || !email || !telefono || !password || !rol) {
    res.status(400).json({
      success: false,
      message: 'Faltan campos obligatorios para el registro'
    });
    return;
  }

  // Englobo todo en una estructura de control de excepciones.
  try {
    // Cifro la contraseña antes de guardarla en la base de datos.
    const hash = await bcrypt.hash(password, 10);

    // Preparo la consulta SQL para insertar al nuevo usuario.
    const sql = `
      INSERT INTO usuarios (nombre, email, telefono, password, rol)
      VALUES (?, ?, ?, ?, ?)
    `;

    // Inserto el nuevo usuario.
    conexion.query(sql, [nombre, email, telefono, hash, rol], (err, result) => {
      if (err) {
        // Si ocurre un error al insertar el usuario (por ejemplo, email duplicado), lo mostramos en consola.
        console.error('Error al registrar usuario:', err);

        // Enviamos una respuesta al cliente indicando que hubo un fallo en el servidor.
        res.status(500).json({
          success: false,
          message: 'Error interno al registrar el usuario'
        });
        return;
      }

      // Si la inserción fue exitosa, devolvemos una respuesta de éxito al cliente.
      res.status(201).json({
        success: true,
        message: 'Usuario registrado correctamente'
      });
    });

  } catch (error) {
    // Si ocurre un error durante el proceso de cifrado de la contraseña o cualquier otro fallo en el bloque try, lo mostramos por consola (para depurar más fácil).
    console.error('Error al cifrar la contraseña:', error);

    // Devolvemos una respuesta indicando que hubo un problema general en el proceso de registro.
    res.status(500).json({
      success: false,
      message: 'Error al procesar el registro'
    });
  }
});




// --- LOGIN DE USUARIO --- Ruta para verificar las credenciales del usuario y permitir el acceso si son correctas.
app.post('/login', (req: Request, res: Response): void => {
  // Extraigo el email y la contraseña del cuerpo de la solicitud.
  const { email, password } = req.body;

  // Verifico que ambos campos estén presentes.
  if (!email || !password) {
    res.status(400).json({
      success: false,
      message: 'Email y contraseña son obligatorios'
    });
    return;
  }

  // Consulto la base de datos para encontrar al usuario por email.
  const sql = 'SELECT * FROM usuarios WHERE email = ?';

  // Realizamos una consulta a la base de datos para buscar un usuario por su email.
  conexion.query(sql, [email], async (err, resultados: any[]) => {
    // Si ocurre algún error al hacer la consulta (por ejemplo, problemas de conexión), lo mostramos por consola.
    if (err) {
      console.error('Error al buscar el usuario:', err);

      // Devolvemos una respuesta con código 500 indicando que hubo un fallo interno en el servidor.
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
      return;
    }

    // Si la consulta no devuelve ningún resultado, significa que el usuario no existe en la base de datos.
    if (resultados.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
      return;
    }

    // Si sí hay resultados, extraemos el primer usuario encontrado.
    const usuario = resultados[0];

    // Comparo la contraseña proporcionada con la guardada (cifrada).
    const esValida = await bcrypt.compare(password, usuario.password);

    if (!esValida) {
      res.status(401).json({
        success: false,
        message: 'Contraseña incorrecta'
      });
      return;
    }

    // Si las credenciales son correctas, devuelvo los datos básicos del usuario.
    res.json({
      success: true,
      message: 'Login exitoso',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });
  });
});



// --- RESERVA DEL SALÓN (CLIENTE) --- Ruta para guardar una nueva reserva de salón.
app.post('/reservas', (req: Request, res: Response): void => {
  // Creo las variables para almacenar los datos enviados desde el frontend.
  const { id_usuario, nombre, telefono, fecha_reserva, tipo_evento, comentario, email, turno, hora_inicio, hora_fin } = req.body;

  // Verifico si el usuario ha enviado todos los campos necesarios para realizar la reserva.
  if (!id_usuario || !nombre || !telefono || !fecha_reserva || !tipo_evento || !comentario || !email || !turno || !hora_inicio || !hora_fin) {
    // Si falta algún campo, se devuelve un error 400 indicando que faltan datos obligatorios.
    res.status(400).json({
      success: false,
      message: 'Faltan campos obligatorios para la reserva'
    });
    return; // Se detiene la ejecución para evitar errores adicionales.
  }

  // Verifico que el teléfono tenga exactamente 9 dígitos numéricos.
  const telefonoValido = /^\d{9}$/.test(telefono);
  if (!telefonoValido) {
    res.status(400).json({
      success: false,
      message: 'El teléfono debe contener exactamente 9 dígitos numéricos'
    });
    return;
  }

  // Verifico que el email tenga un formato válido.
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailValido) {
    res.status(400).json({
      success: false,
      message: 'El formato del email no es válido'
    });
    return;
  }

  // Creo la consulta SQL que me permitirá contar cuántas reservas activas (pendientes o confirmadas) tiene el usuario para hoy o fechas futuras.
  const consultaReservasUsuario = `
    SELECT COUNT(*) AS total FROM reservas 
    WHERE id_usuario = ? 
      AND estado IN ('pendiente', 'confirmada') 
      AND fecha_reserva >= CURDATE()
    `;

  // Ejecuto la consulta para contar cuántas reservas activas (pendientes o confirmadas) tiene el usuario cuya fecha aún no ha pasado.
  conexion.query(consultaReservasUsuario, [id_usuario], (errorUsuario, resultadoUsuario: any[]) => {

  // Verifico si ocurrió un error al ejecutar la consulta de las reservas del usuario.
  if (errorUsuario) {
    console.error('Error al contar las reservas del usuario:', errorUsuario);
    res.status(500).json({
      success: false,
      message: 'Error interno al verificar las reservas del usuario'
    });
    return; // Se detiene la ejecución porque no se pudo hacer la comprobación correctamente.
  }

  // Extraigo el total de reservas activas que tiene el usuario.
  const totalUsuario = resultadoUsuario[0].total;

  // Verifico si el usuario ya tiene 2 reservas activas con fechas futuras (o para hoy mismo).
  if (totalUsuario >= 2) {
    res.status(400).json({
      success: false,
      message: 'Ya tienes 2 reservas activas. Espera a que alguna se confirme, cancele o pase su fecha para hacer otra.'
    });
    return; // Se detiene la ejecución porque el usuario ya alcanzó el máximo de reservas activas.
  }


    // --- Verificación de reservas --- Verifico si ya existen 2 reservas para la fecha y turno especificados.
    const consultaConteo = `
      SELECT COUNT(*) AS total FROM reservas 
      WHERE fecha_reserva = ? AND turno = ? AND hora_inicio = ? AND hora_fin = ?
    `;

    // Ejecuto la consulta para comprobar cuántas reservas ya existen en esa fecha, turno y hora.
    conexion.query(consultaConteo, [fecha_reserva, turno, hora_inicio, hora_fin], (error, resultados: any[]) => {
      if (error) {
        // Si ocurre un error en la consulta, se devuelve un error 500 indicando un problema interno del servidor.
        console.error('Error al verificar las reservas:', error);
        res.status(500).json({
          success: false,
          message: 'Error interno del servidor'
        });
        return; // Se detiene la ejecución porque no se puede continuar sin esta verificación.
      }

      const totalReservas = resultados[0].total;

      // Verifico si ya existen 2 reservas en esa fecha y turno.
      if (totalReservas >= 2) {
        // Si ya hay 2 reservas, se devuelve un error 400 indicando que no se pueden hacer más reservas para ese día y turno.
        res.status(400).json({
          success: false,
          message: 'El salón ya tiene 2 reservas para ese día y turno. Por favor, elige otra fecha o turno.'
        });
        return; // Se detiene la ejecución porque no se puede permitir más reservas en ese turno.
      }

      // --- Si no hay más de 2 reservas --- Creo la consulta SQL para insertar la nueva reserva.
      const insertarReserva = `
        INSERT INTO reservas (id_usuario, nombre, telefono, fecha_reserva, tipo_evento, comentario, email, turno, hora_inicio, hora_fin)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      // Organizo los valores que voy a insertar en el mismo orden en el que aparecen los signos ? de la consulta.
      const valores = [id_usuario, nombre, telefono, fecha_reserva, tipo_evento, comentario, email, turno, hora_inicio, hora_fin];

      // Ejecuto la consulta para insertar la nueva reserva en la base de datos.
      conexion.query<ResultSetHeader>(insertarReserva, valores, (error, datos) => {
        if (error) {
          // Si ocurre un error al guardar la reserva, se devuelve un error 500.
          console.error('Error al guardar la reserva:', error);
          res.status(500).json({
            success: false,
            message: 'Error interno al guardar la reserva'
          });
        } else {
          // Si la reserva se guarda correctamente, se devuelve una respuesta exitosa.
          res.status(201).json({
            success: true,
            message: 'Reserva realizada correctamente',
            idReserva: datos.insertId // Devuelvo el ID de la reserva creada.
          });
        }
      });
    });
  });
});



// --- VER RESERVAS POR PARTE DEL CLIENTE --- Ruta para obtener todas las reservas realizadas por un usuario concreto.
app.get('/reservas/cliente/:id_usuario', (req: Request, res: Response): void => {
  // Capturo el ID del usuario desde los parámetros de la URL (por ejemplo, /reservas/cliente/5).
  const id_usuario = req.params.id_usuario;

  // Creo la consulta SQL para obtener todas las reservas asociadas a este usuario.
  const consultaReservasCliente = `
    SELECT * FROM reservas
    WHERE id_usuario = ?
    ORDER BY fecha_reserva ASC
  `;

  // Ejecuto la consulta pasando el ID del usuario como parámetro para buscar sus reservas.
  conexion.query(consultaReservasCliente, [id_usuario], (error, resultados) => {
    // Verifico si ha ocurrido algún error al realizar la consulta.
    if (error) {
      // Si ocurre un error durante la consulta, se devuelve un error 500 indicando fallo interno del servidor.
      console.error('Error al obtener las reservas del cliente:', error);
      res.status(500).send('Error interno del servidor');
    } else {
      // Si la consulta se ejecuta correctamente, se devuelven las reservas encontradas en formato JSON.
      res.json(resultados); // Devuelvo el array de reservas del cliente para que el frontend pueda mostrarlas.
    }
  });
});



// --- VER TODAS LAS RESERVAS (ADMIN) --- Ruta para obtener todas las reservas registradas en la base de datos.
app.get('/reservas', (req: Request, res: Response): void => {
  // Creo la consulta SQL para obtener todas las reservas existentes ordenadas por fecha.
  const consultaTodasReservas = `
    SELECT * FROM reservas
    ORDER BY fecha_reserva ASC
  `;

  // Ejecuto la consulta para traer todas las reservas almacenadas en la base de datos.
  conexion.query(consultaTodasReservas, (error, resultados) => {
    // Verifico si ha ocurrido algún error al realizar la consulta.
    if (error) {
      // Si ocurre un error durante la consulta, se devuelve un error 500 indicando fallo interno del servidor.
      console.error('Error al obtener todas las reservas:', error);
      res.status(500).send('Error interno del servidor');
    } else {
      // Si la consulta se ejecuta correctamente, se devuelven todas las reservas en formato JSON.
      res.json(resultados); // Devuelvo el array de todas las reservas para que el admin pueda gestionarlas o verlas.
    }
  });
});




// --- RESUMEN DE FECHAS CON RESERVAS --- Ruta para obtener cuántas reservas hay por fecha y estado
app.get('/reservas/fechas', (req: Request, res: Response): void => {
  // Creo la consulta SQL para contar cuántas reservas hay por fecha y estado (pendiente o confirmado).
  const consultaFechas = `
    SELECT fecha_reserva,
           SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) AS pendientes,
           SUM(CASE WHEN estado = 'confirmada' THEN 1 ELSE 0 END) AS confirmadas,
           COUNT(*) AS total
    FROM reservas
    GROUP BY fecha_reserva
    ORDER BY fecha_reserva ASC
  `;

  // Ejecuto la consulta para traer las fechas agrupadas.
  conexion.query(consultaFechas, (error, resultados) => {
    if (error) {
      // Si hay error, devuelvo un 500.
      console.error('Error al obtener fechas de reservas:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener las fechas de reservas'
      });
    } else {
      // Si va bien, devuelvo los resultados.
      res.status(200).json(resultados);
    }
  });
});


// --- ACTUALIZAR ESTADO DE UNA RESERVA (ADMIN)--- Ruta para modificar el campo "estado" de una reserva concreta.
app.put('/reservas/:id_reserva', (req: Request, res: Response): void => {
  // Capturo el ID de la reserva desde los parámetros de la URL (por ejemplo, /reservas/5).
  const id_reserva = req.params.id_reserva;

  // Extraigo el nuevo estado desde el cuerpo de la petición (viene como JSON).
  const { estado } = req.body;

  // Verifico que el estado esté presente y sea una cadena válida.
  if (!estado || typeof estado !== 'string') {
    res.status(400).json({
      success: false,
      message: 'El estado es obligatorio y debe ser un texto válido'
    });
    return; // Se detiene la ejecución si el estado no es correcto.
  }

  // Preparo la consulta SQL para actualizar solo el campo "estado".
  const consulta = `UPDATE reservas SET estado = ? WHERE id_reserva = ?`;

  // Ejecuto la consulta pasando el nuevo estado y el ID de la reserva.
  conexion.query(consulta, [estado, id_reserva], (error, resultado) => {
    if (error) {
      // Si ocurre un error durante la consulta, lo muestro por consola.
      console.error('Error al actualizar el estado de la reserva:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno al actualizar la reserva'
      });
    } else {
      // Verifico si realmente se modificó algún registro.
      if ((resultado as ResultSetHeader).affectedRows === 0) {
        res.status(404).json({
          success: false,
          message: 'No se encontró ninguna reserva con ese ID'
        });
      } else {
        // Si la actualización fue exitosa, devuelvo un mensaje de confirmación.
        res.status(200).json({
          success: true,
          message: `Estado de la reserva con ID ${id_reserva} actualizado correctamente`
        });
      }
    }
  });
});



// Aquí inicio el servidor. Lo hago escuchar en el puerto que definí arriba (3000) y muestrará un mensaje en la consola indicando que el servidor está en funcionamiento.
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});




