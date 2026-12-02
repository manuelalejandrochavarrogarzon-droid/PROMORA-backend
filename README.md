# PROMORA Backend

API REST de PROMORA, una plataforma colombiana que conecta a consumidores con promociones, descuentos y ofertas publicadas por diferentes comercios y marcas.

## Descripción

PROMORA permite gestionar usuarios, comercios, promociones, favoritos y estadísticas mediante una API REST desarrollada con Node.js y Express.

La plataforma cuenta con tres roles:

- **Customer:** consulta promociones y administra sus favoritos.
- **Merchant:** publica y administra sus propias promociones.
- **Admin:** administra usuarios, promociones y estadísticas generales.

## Tecnologías utilizadas

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JavaScript
- JSON Web Token (JWT)
- bcryptjs
- CORS
- dotenv

## Arquitectura

El backend utiliza una estructura organizada por responsabilidades:

- `config/`: configuración de la base de datos.
- `controllers/`: lógica de negocio.
- `middlewares/`: autenticación y control de permisos.
- `models/`: modelos de datos.
- `routes/`: rutas de la API.
- `utils/`: funciones auxiliares.

## Funcionalidades

### Autenticación

- Registro de usuarios.
- Inicio de sesión.
- Autenticación mediante JWT.
- Cambio de contraseña.

### Usuarios

- Consulta y actualización del perfil.
- Administración de usuarios.

### Promociones

- Consulta de promociones.
- Creación y edición de promociones.
- Eliminación de promociones.
- Registro de clics.
- Administración de estados.

### Favoritos

- Agregar promociones a favoritos.
- Consultar favoritos.
- Eliminar favoritos.

### Estadísticas

- Estadísticas de comerciantes.
- Estadísticas generales del administrador.

## Instalación

Clonar el repositorio:

```bash
git clone <URL_DEL_REPOSITORIO>
```

Ingresar a la carpeta:

```bash
cd PROMORA-backend
```

Instalar dependencias:

```bash
npm install
```

Crear un archivo `.env` con las siguientes variables:

```env
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=tu_uri_de_mongodb
JWT_SECRET=tu_secreto_jwt
```

Iniciar el servidor en desarrollo:

```bash
npm run dev
```

Iniciar el servidor:

```bash
npm start
```

## API publicada

Backend desplegado en Render:

https://promora-backend-4z5b.onrender.com

Estado de la API:

https://promora-backend-4z5b.onrender.com/api/status

## Base de datos

La aplicación utiliza MongoDB Atlas para almacenar usuarios, promociones y favoritos.

Las credenciales se gestionan mediante variables de entorno y no deben publicarse en GitHub.

## Autores

Proyecto desarrollado como proyecto final del programa Full Stack Web Development de TripleTen.
