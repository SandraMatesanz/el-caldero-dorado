# El Caldero Dorado

El Caldero Dorado es un proyecto full-stack académico basado en el concepto de una librería online de fantasía.

La aplicación incluye catálogo público, búsqueda por título o autor, vista de detalle de libro, formulario de contacto, registro e inicio de sesión, carrito simulado y sistema de reserva del salón. También incorpora vistas de administración para gestionar libros, mensajes y reservas.

## Tecnologías utilizadas
- Angular 19 (standalone)
- TypeScript
- Node.js
- Express
- MySQL / MariaDB
- ngx-bootstrap
- Postman

## Funcionalidades
- Catálogo de libros por categorías
- Búsqueda por título o autor
- Vista de detalle de libro
- Registro e inicio de sesión
- Formulario de contacto
- Carrito simulado con localStorage
- Sistema de reservas con calendario visual
- Gestión del catálogo para administradores
- Gestión de mensajes de contacto para administradores
- Gestión de reservas para administradores

## Estructura del proyecto
el-caldero-dorado/
├─ backend/
└─ frontend/

## Ejecución en local

### Backend
cd backend
npm install
npm run dev

### Frontend
cd frontend
npm install
npm start

## Base de datos
Este proyecto está preparado para ejecutarse en local con MySQL/MariaDB.

Antes de iniciar el backend, asegúrate de tener MySQL activo.
El backend está preparado para crear la base de datos y las tablas necesarias para las pruebas en local.

## Cómo probarlo
- Como cliente: puedes registrarte directamente desde la aplicación.
- Como administrador: para una prueba local, puedes cambiar manualmente el campo `rol` de un usuario a `admin` en la tabla `usuarios` de la base de datos.

## Notas
- Este repositorio está pensado con fines académicos y de portfolio.
- La versión pública no incluye credenciales de prueba ni datos sensibles.
- El proyecto está diseñado para ejecutarse en local.