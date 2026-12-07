# API REST de Productos y Usuarios — Node + Express + PostgreSQL

API REST con **CRUD de productos**, **CRUD de usuarios** y **login con JWT**, más un frontend sencillo en HTML + JavaScript que la consume.

Proyecto de la **Clase 4** del curso Fullstack, ampliado con la tarea (CRUD de usuarios, modificar y eliminar) y con login.

**Tecnologías:** Node.js · Express 5 · PostgreSQL · Sequelize · JWT · dotenv · CORS · Morgan · HTML/CSS/JS (sin frameworks)

![CRUD de productos](docs/img/03-productos.png)

---

## Índice

1. [¿Qué es una API REST?](#1-qué-es-una-api-rest)
2. [Cómo funciona el proyecto](#2-cómo-funciona-el-proyecto)
3. [Requisitos](#3-requisitos)
4. [Usar este proyecto (inicio rápido)](#4-usar-este-proyecto-inicio-rápido)
5. [Crearlo desde cero, paso a paso](#5-crearlo-desde-cero-paso-a-paso)
6. [Endpoints de la API](#6-endpoints-de-la-api)
7. [Probar la API](#7-probar-la-api)
8. [Frontend](#8-frontend)
9. [Errores comunes](#9-errores-comunes)
10. [Subir a GitHub](#10-subir-a-github)

---

## 1. ¿Qué es una API REST?

Es un backend que **solo hace la lógica** (base de datos, consultas y respuestas en JSON). **No tiene vistas**: cualquier frontend se puede conectar a ella, ya sea HTML+JS, React, Vue, Angular o una app móvil.

**CRUD** = **C**reate (crear), **R**ead (leer), **U**pdate (modificar), **D**elete (eliminar). Cada acción usa un método HTTP:

| Acción | Método | Ruta |
|---|---|---|
| Listar | `GET` | `/api/producto` |
| Guardar | `POST` | `/api/producto` |
| Mostrar uno | `GET` | `/api/producto/:id` |
| Modificar | `PUT` | `/api/producto/:id` |
| Eliminar | `DELETE` | `/api/producto/:id` |

- `GET` pide datos.
- `POST` envía datos al servidor. El **login siempre va por POST**, nunca por GET, para que la contraseña no viaje en la URL.
- `PUT` modifica.
- `DELETE` elimina.

---

## 2. Cómo funciona el proyecto

Cada petición pasa por estas capas:

```mermaid
flowchart LR
    F["Frontend<br/>(HTML + JS)"] -- "fetch()<br/>JSON" --> I["src/index.js<br/>Express + CORS + Morgan"]
    I --> R["src/routes<br/>¿qué ruta es?"]
    R --> M{"middleware<br/>¿token válido?"}
    M -- "sí" --> C["src/controllers<br/>lógica"]
    M -- "no" --> E["401<br/>Debes iniciar sesión"]
    C --> MO["src/models<br/>Sequelize"]
    MO --> DB[("PostgreSQL<br/>bd_productos_api")]
```

**Login con JWT.** Al iniciar sesión, el servidor entrega un **token**, una especie de "llave". El frontend lo guarda y lo manda en cada petición:

```mermaid
sequenceDiagram
    actor U as Usuario
    participant F as Frontend
    participant A as API
    participant DB as PostgreSQL

    U->>F: escribe email y contraseña
    F->>A: POST /api/login
    A->>DB: buscar usuario por email
    DB-->>A: usuario (con contraseña cifrada)
    A->>A: verificar contraseña
    A-->>F: { token, usuario }
    F->>F: guardar token en localStorage
    F->>A: GET /api/producto<br/>Authorization: Bearer <token>
    A->>A: verificar token
    A-->>F: [ productos ]
```

### Estructura final

```
proy-api-producto/
├── package.json
├── .env                       ← contraseñas y claves (NO se sube a GitHub)
├── .env.example               ← plantilla del .env (sí se sube)
├── .gitignore
├── producto.rest              ← pruebas de la API de productos
├── usuario.rest               ← pruebas de la API de usuarios
├── login.html                 ← frontend: login y registro
├── index.html                 ← frontend: CRUD de productos
├── usuarios.html              ← frontend: CRUD de usuarios
├── sesion.js                  ← frontend: manejo del token (compartido)
├── docs/img/                  ← capturas del README
└── src/
    ├── index.js               ← servidor Express
    ├── config.js              ← lee el .env y valida las variables
    ├── routes/index.js        ← todas las rutas
    ├── middlewares/auth.js    ← verifica el token
    ├── utils/password.js      ← cifra y verifica contraseñas
    ├── controllers/
    │   ├── producto.controller.js
    │   ├── usuario.controller.js
    │   └── auth.controller.js ← login
    └── models/
        ├── conexion.js        ← conexión a PostgreSQL
        ├── producto.js
        └── usuario.js
```

---

## 3. Requisitos

| Herramienta | Para qué | Descarga |
|---|---|---|
| **Node.js** 18 o superior | Ejecutar el servidor | https://nodejs.org |
| **PostgreSQL** + **pgAdmin** | Base de datos | https://www.postgresql.org/download/ |
| **VS Code** | Editor | https://code.visualstudio.com |
| Extensión **REST Client** (VS Code) | Probar la API | Buscar "REST Client" en Extensiones |

Para comprobar que Node está instalado:

```bash
node -v
npm -v
```

---

## 4. Usar este proyecto (inicio rápido)

Si ya tienes el código y solo quieres hacerlo funcionar:

1. **Crea la base de datos** en pgAdmin. Clic derecho en *Databases* → *Create* → *Database*, y ponle de nombre `bd_productos_api`.
2. **Instala las dependencias:**
   ```bash
   npm install
   ```
3. **Crea tu archivo `.env`**: copia [.env.example](.env.example) como `.env` y pon tu usuario y contraseña de PostgreSQL. Para `JWT_SECRET`, genera una clave con:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
4. **Arranca el servidor:**
   ```bash
   npm run dev
   ```
   Debes ver:
   ```
   Servidor iniciado en http://127.0.0.1:3000
   Conexión correcta a BD
   ```
   Las tablas `Productos` y `Usuarios` se crean solas.
5. **Abre `login.html`** en el navegador, pulsa **Regístrate**, crea tu cuenta y listo.

---

## 5. Crearlo desde cero, paso a paso

### Paso 1 — Crear el proyecto

```bash
mkdir proy-api-producto
cd proy-api-producto
code .
npm init --yes
npm install express cors sequelize pg pg-hstore jsonwebtoken dotenv
npm install -D morgan
```

> **`dependencies` vs `devDependencies`.** `-D` instala el paquete solo para desarrollo. En `package.json`, `express` queda en `"dependencies"` (lo necesita la app siempre) y `morgan` en `"devDependencies"` (solo sirve mientras programas).

| Paquete | Para qué sirve |
|---|---|
| `express` | Crear el servidor y las rutas |
| `cors` | Permitir que un frontend se conecte a la API |
| `sequelize` | ORM: trabajar con la base de datos usando JavaScript en vez de SQL |
| `pg`, `pg-hstore` | Driver para que Sequelize hable con PostgreSQL |
| `jsonwebtoken` | Crear y verificar los tokens del login |
| `dotenv` | Leer contraseñas y claves desde el archivo `.env` |
| `morgan` | Mostrar cada petición en la terminal |

En `package.json`, agrega el script:

```json
"scripts": {
  "dev": "node src/index.js"
}
```

Crea un archivo `.gitignore` con:

```
node_modules
.env
```

### Paso 2 — Crear la base de datos

En **pgAdmin**: servidor PostgreSQL → clic derecho en *Databases* → *Create* → *Database* → nombre **`bd_productos_api`** → *Save*.

No hace falta crear tablas, porque Sequelize las crea. El puerto suele ser **5432**. Puedes verlo con clic derecho en el servidor → *Properties* → *Connection*.

### Paso 3 — Variables de entorno (`.env`)

Las contraseñas y claves **no se escriben en el código**. Si estuvieran ahí, cualquiera que vea el repositorio en GitHub las tendría. Se guardan en un archivo **`.env`**, que está en `.gitignore` y por eso nunca se sube.

📄 `.env`, en la raíz del proyecto

```ini
# Servidor
PORT=3000

# Base de datos PostgreSQL
DB_NAME=bd_productos_api
DB_USER=postgres
DB_PASSWORD=TU_CONTRASEÑA
DB_HOST=localhost
DB_PORT=5432

# JWT: clave para firmar los tokens (larga y aleatoria)
JWT_SECRET=pon_aqui_una_clave_larga_y_aleatoria
JWT_EXPIRA=2h
```

Para generar un `JWT_SECRET` seguro:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

📄 `.env.example`: crea una **copia del `.env` sin los datos reales**. Esta sí se sube a GitHub, para que quien clone el proyecto sepa qué variables tiene que llenar.

📄 `src/config.js`: lee el `.env` y comprueba que no falte nada. El resto del código saca los datos de aquí.

```js
// Lee el archivo .env y deja sus valores en process.env
require('dotenv').config({ quiet: true });

// Si falta alguna variable obligatoria, el servidor no arranca
const obligatorias = ['DB_NAME', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET'];
const faltan = obligatorias.filter((nombre) => !process.env[nombre]);
if (faltan.length > 0) {
  console.error('Faltan variables en el archivo .env: ' + faltan.join(', '));
  console.error('Copia .env.example como .env y completa tus datos.');
  process.exit(1);
}

module.exports = {
  PORT: process.env.PORT || 3000,
  DB_NAME: process.env.DB_NAME,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: process.env.DB_PORT || 5432,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRA: process.env.JWT_EXPIRA || '2h',
};
```

### Paso 4 — Conexión a la base de datos

📄 `src/models/conexion.js`

```js
const { Sequelize } = require('sequelize');
const config = require('../config');   // los datos vienen del archivo .env

const sequelize = new Sequelize(config.DB_NAME, config.DB_USER, config.DB_PASSWORD, {
  host: config.DB_HOST,
  port: config.DB_PORT,
  dialect: 'postgres',
});

async function testConexion() {
  try {
    await sequelize.authenticate();
    console.log('Conexión correcta a BD');
  } catch (error) {
    console.error('Error de conexión a base de datos:', error);
  }
}
testConexion();

module.exports = sequelize;
```

### Paso 5 — Modelos (las tablas)

📄 `src/models/producto.js`

```js
const { DataTypes } = require('sequelize');
const sequelize = require('./conexion');

const Producto = sequelize.define('Producto', {
  nombre: { type: DataTypes.STRING(100) },        // varchar(100)
  precio: { type: DataTypes.DECIMAL(12, 2) },
  descripcion: { type: DataTypes.TEXT },
  cantidad: { type: DataTypes.INTEGER },
});

Producto.sync();   // crea la tabla si no existe ("migra")

module.exports = Producto;
```

📄 `src/models/usuario.js`

```js
const { DataTypes } = require('sequelize');
const sequelize = require('./conexion');

const Usuario = sequelize.define('Usuario', {
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },  // se guarda cifrada
});

Usuario.sync();

module.exports = Usuario;
```

Sequelize agrega solo los campos `id`, `createdAt` y `updatedAt`.

### Paso 6 — Cifrar contraseñas

**Nunca** se guarda una contraseña tal cual. Se usa `scrypt`, que ya viene con Node, así que no hay que instalar nada.

📄 `src/utils/password.js`

```js
const crypto = require('crypto');

// Cifra la contraseña. Se guarda como "sal:hash".
function cifrarPassword(password) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, sal, 64).toString('hex');
  return sal + ':' + hash;
}

// Comprueba si la contraseña escrita coincide con la guardada
function verificarPassword(password, guardada) {
  const [sal, hash] = guardada.split(':');
  if (!sal || !hash) return false;
  const hashEscrito = crypto.scryptSync(password, sal, 64);
  const hashGuardado = Buffer.from(hash, 'hex');
  return hashGuardado.length === hashEscrito.length &&
    crypto.timingSafeEqual(hashGuardado, hashEscrito);
}

module.exports = { cifrarPassword, verificarPassword };
```

### Paso 7 — Controladores (la lógica)

📄 `src/controllers/producto.controller.js`

```js
const Producto = require('../models/producto');

async function listarProducto(req, res) {
  const productos = await Producto.findAll();
  return res.json(productos);
}

async function guardarProducto(req, res) {
  const datos = req.body;             // lo que llega en el body (JSON)
  await Producto.create(datos);
  return res.json({ mensaje: 'Producto guardado' });
}

async function mostrarProducto(req, res) {
  const id = req.params.id;           // el :id de la URL
  const producto = await Producto.findByPk(id);   // buscar por llave primaria
  return res.json(producto);          // si no existe, devuelve null
}

async function modificarProducto(req, res) {
  const id = req.params.id;
  const producto = await Producto.findByPk(id);
  if (!producto) {
    return res.status(404).json({ mensaje: 'Producto no encontrado' });
  }
  await producto.update(req.body);    // actualiza solo los campos que llegan
  return res.json({ mensaje: 'Producto modificado' });
}

async function eliminarProducto(req, res) {
  const id = req.params.id;
  const producto = await Producto.findByPk(id);
  if (!producto) {
    return res.status(404).json({ mensaje: 'Producto no encontrado' });
  }
  await producto.destroy();           // borra el registro de la tabla
  return res.json({ mensaje: 'Producto eliminado' });
}

module.exports = {
  listarProducto,
  guardarProducto,
  mostrarProducto,
  modificarProducto,
  eliminarProducto,
};
```

> Las funciones que usan `await` llevan **`async`** delante.

📄 `src/controllers/usuario.controller.js`

Sigue la misma idea que productos, con tres diferencias:

- **Cifrado:** la contraseña se cifra antes de guardarla.
- **Respuestas:** la contraseña **nunca** se devuelve; se excluye con `attributes: { exclude: ['password'] }`.
- **Permisos:** cada usuario **solo puede modificar o eliminar su propia cuenta**. Si no es la suya, la API responde **403**.

Mira el archivo completo en [src/controllers/usuario.controller.js](src/controllers/usuario.controller.js). La parte de permisos es esta:

```js
// req.usuario lo pone el middleware verificarToken con los datos del token
function esSuCuenta(req) {
  return Number(req.params.id) === req.usuario.id;
}

async function modificarUsuario(req, res) {
  if (!esSuCuenta(req)) {
    return res.status(403).json({ mensaje: 'Solo puedes modificar tu propia cuenta' });
  }
  // ... buscar, cifrar la contraseña si llega una nueva y actualizar
}
```

### Paso 8 — Login con JWT

El token se firma con `JWT_SECRET`, que viene del `.env` a través de `src/config.js`. Quien conozca esa clave podría fabricar tokens válidos, por eso nunca va en el código.

📄 `src/controllers/auth.controller.js`

```js
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario');
const { verificarPassword } = require('../utils/password');
const { JWT_SECRET, JWT_EXPIRA } = require('../config');

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' });
  }

  const usuario = await Usuario.findOne({ where: { email } });

  // Mismo mensaje si no existe o si la contraseña está mal:
  // así no se revela qué emails están registrados
  if (!usuario || !verificarPassword(password, usuario.password)) {
    return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
  }

  const token = jwt.sign(
    { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRA }
  );

  return res.json({
    mensaje: 'Bienvenido ' + usuario.nombre,
    token,
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
  });
}

module.exports = { login };
```

📄 `src/middlewares/auth.js`: un **middleware** es una función que se ejecuta **antes** del controlador. Este revisa el token.

```js
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');

// Revisa que la petición traiga el header:  Authorization: Bearer <token>
function verificarToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión' });
  }

  try {
    req.usuario = jwt.verify(token, JWT_SECRET);   // datos del usuario logueado
    next();                                        // continuar al controlador
  } catch (error) {
    return res.status(401).json({ mensaje: 'Sesión inválida o expirada' });
  }
}

module.exports = verificarToken;
```

### Paso 9 — Rutas

📄 `src/routes/index.js`

```js
const express = require('express');
const routes = express.Router();
const productoController = require('../controllers/producto.controller');
const usuarioController = require('../controllers/usuario.controller');
const authController = require('../controllers/auth.controller');
const verificarToken = require('../middlewares/auth');

// ---- Rutas públicas (no necesitan token) ----
routes.post('/login', authController.login);
routes.post('/usuario', usuarioController.guardarUsuario);   // registro

// ---- Rutas protegidas (necesitan "Authorization: Bearer <token>") ----
routes.get('/producto', verificarToken, productoController.listarProducto);
routes.post('/producto', verificarToken, productoController.guardarProducto);
routes.get('/producto/:id', verificarToken, productoController.mostrarProducto);
routes.put('/producto/:id', verificarToken, productoController.modificarProducto);
routes.delete('/producto/:id', verificarToken, productoController.eliminarProducto);

routes.get('/usuario', verificarToken, usuarioController.listarUsuario);
routes.get('/usuario/:id', verificarToken, usuarioController.mostrarUsuario);
routes.put('/usuario/:id', verificarToken, usuarioController.modificarUsuario);
routes.delete('/usuario/:id', verificarToken, usuarioController.eliminarUsuario);

module.exports = routes;
```

> ⚠️ Las funciones van **sin paréntesis**: `productoController.listarProducto`, no `listarProducto()`. Express las llama cuando llega la petición.

### Paso 10 — Servidor

📄 `src/index.js`

```js
const config = require('./config');   // primero: carga el .env
const express = require('express');
const app = express();
const puerto = config.PORT;
const routes = require('./routes/index');
const cors = require('cors');
const morgan = require('morgan');

app.use(morgan('dev'));      // muestra cada petición en la terminal
app.use(cors());             // debe ir ANTES de las rutas
app.use(express.json());     // para leer el body de POST/PUT
app.use('/api', routes);     // todas las rutas empiezan con /api

app.listen(puerto, function () {
  console.log('Servidor iniciado en http://127.0.0.1:' + puerto);
});
```

> ⚠️ **El orden importa.** `app.use(cors())` y `app.use(express.json())` deben ir **antes** de `app.use('/api', routes)`. Si `cors()` va después, el navegador bloquea todas las peticiones del frontend.
>
> ⚠️ Es **`app.use`**, no `app.set`.

### Paso 11 — Arrancar

```bash
npm run dev
```

> ⚠️ **Cada vez que cambies el backend, reinicia el servidor** con `Ctrl + C` y luego `npm run dev`.

Para ver las tablas en pgAdmin: *bd_productos_api* → *Schemas* → *public* → *Tables*, clic derecho → *Refresh*.

---

## 6. Endpoints de la API

Base: `http://127.0.0.1:3000/api`

| Método | Ruta | ¿Token? | Body | Respuesta |
|---|---|---|---|---|
| `POST` | `/login` | No | `{ email, password }` | `{ mensaje, token, usuario }` |
| `POST` | `/usuario` | No | `{ nombre, email, password }` | `{ mensaje }` (registro) |
| `GET` | `/usuario` | Sí | — | lista de usuarios (sin contraseña) |
| `GET` | `/usuario/:id` | Sí | — | un usuario |
| `PUT` | `/usuario/:id` | Sí, solo su dueño | `{ nombre?, email?, password? }` | `{ mensaje, usuario }` |
| `DELETE` | `/usuario/:id` | Sí, solo su dueño | — | `{ mensaje }` |
| `GET` | `/producto` | Sí | — | lista de productos |
| `POST` | `/producto` | Sí | `{ nombre, precio, cantidad, descripcion }` | `{ mensaje }` |
| `GET` | `/producto/:id` | Sí | — | un producto o `null` |
| `PUT` | `/producto/:id` | Sí | campos a cambiar | `{ mensaje }` |
| `DELETE` | `/producto/:id` | Sí | — | `{ mensaje }` |

**Códigos de respuesta:**

| Código | Significa |
|---|---|
| `200` | Todo bien |
| `400` | Faltan datos o el email ya está registrado |
| `401` | No hay token, el token es inválido o expiró, o el login falló |
| `403` | Intentas modificar o eliminar la cuenta de otro usuario |
| `404` | No existe ese id |

---

## 7. Probar la API

Como la API no tiene pantallas, se prueba con **REST Client** (extensión de VS Code), **Postman** o **Insomnia**.

### Con REST Client

Abre [usuario.rest](usuario.rest) o [producto.rest](producto.rest). Encima de cada petición aparece **Send Request**; al hacer clic, la respuesta sale a la derecha.

Orden recomendado:

1. En `usuario.rest`, ejecuta **Registrar** para crear un usuario.
2. Ejecuta **Login**. REST Client guarda el token de la respuesta:
   ```http
   # @name login
   POST http://127.0.0.1:3000/api/login
   Content-Type: application/json

   {
     "email": "ana@ejemplo.com",
     "password": "secreto123"
   }

   ###
   @token = {{login.response.body.token}}
   ```
3. Las demás peticiones usan ese token:
   ```http
   ### Listar
   GET http://127.0.0.1:3000/api/producto
   Authorization: Bearer {{token}}
   ```

> ⚠️ Cada petición se separa con **tres** `###`. Con uno o dos no aparece el botón *Send Request*.

### Con Postman

1. Haz un `POST` a `http://127.0.0.1:3000/api/login` con *Body* → *raw* → *JSON*, y copia el `token` de la respuesta.
2. En las demás peticiones, ve a la pestaña *Authorization*, elige *Bearer Token* y pega el token.

---

## 8. Frontend

Son páginas HTML que consumen la API con `fetch()`. No necesitan instalar nada: **ábrelas con doble clic** o con la extensión **Live Server** de VS Code. El servidor tiene que estar corriendo.

| Página | Qué hace |
|---|---|
| [login.html](login.html) | Iniciar sesión o registrarse. Guarda el token en `localStorage`. |
| [index.html](index.html) | CRUD de productos: listar, crear, ver, editar y eliminar. |
| [usuarios.html](usuarios.html) | CRUD de usuarios. Tu fila sale resaltada y es la única que puedes editar o eliminar. |
| [sesion.js](sesion.js) | Código compartido: si no hay token manda al login, agrega el token a cada `fetch` y añade el botón **Salir**. |

Así envía el frontend el token en cada petición ([sesion.js](sesion.js)):

```js
async function peticion(url, opciones = {}) {
  const res = await fetch(url, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + localStorage.getItem('token'),
    },
  });
  const datos = await res.json().catch(() => null);
  if (res.status === 401) {     // token vencido o inválido → volver al login
    cerrarSesion();
    throw new Error('Sesión expirada');
  }
  if (!res.ok) throw new Error(datos?.mensaje || 'Error ' + res.status);
  return datos;
}
```

### Capturas

> Las capturas usan datos de ejemplo.

**Login y registro:** pulsa *Regístrate* para cambiar al formulario de crear cuenta.

| Iniciar sesión | Crear cuenta |
|---|---|
| ![Pantalla de login](docs/img/01-login.png) | ![Pantalla de registro](docs/img/02-registro.png) |

**Productos:** el formulario de arriba sirve para crear y la tabla lista lo que hay en la base. Arriba a la derecha aparecen el usuario con sesión y el botón *Salir*.

![CRUD de productos](docs/img/03-productos.png)

**Editar un producto:** al pulsar *Editar*, el formulario se llena con los datos del producto (`GET /api/producto/:id`) y el botón cambia a *Actualizar*, que envía un `PUT`. Abajo se ve el JSON que devolvió la API.

![Editar producto](docs/img/04-productos-editar.png)

**Usuarios:** tu fila sale resaltada y es la única con *Editar* y *Eliminar*. En las demás solo puedes *Ver*. La contraseña nunca aparece.

![CRUD de usuarios](docs/img/05-usuarios.png)

---

## 9. Errores comunes

| Síntoma | Causa | Solución |
|---|---|---|
| `Cannot GET /producto` | Falta el prefijo `/api` | Usa `http://127.0.0.1:3000/api/producto` |
| El frontend dice "No se pudo conectar con el backend" | El servidor está apagado o CORS está mal | Arranca con `npm run dev` y revisa que `app.use(cors())` vaya **antes** de las rutas |
| `req.body` llega `undefined` | Falta `express.json()` o el header | Agrega `app.use(express.json())` y en las pruebas `Content-Type: application/json` |
| `Faltan variables en el archivo .env` | No existe el `.env` o le falta algún dato | Copia `.env.example` como `.env` y complétalo. Debe estar en la **raíz** del proyecto, no dentro de `src/` |
| `Error de conexión a base de datos` | Datos del `.env` incorrectos o PostgreSQL apagado | Revisa `DB_USER`, `DB_PASSWORD`, `DB_PORT` y que exista `bd_productos_api` |
| `401 Debes iniciar sesión` | La petición no lleva token | Haz login y envía `Authorization: Bearer <token>` |
| `401 Sesión inválida o expirada` | El token venció (dura lo que diga `JWT_EXPIRA`) o cambiaste `JWT_SECRET` | Vuelve a hacer login |
| `403 Solo puedes modificar tu propia cuenta` | El `:id` no es el tuyo | Solo puedes editar o eliminar tu cuenta |
| `400 El email ya está registrado` | El email debe ser único | Usa otro email |
| Un cambio en el código no se nota | El servidor no se reinició | `Ctrl + C` y luego `npm run dev` |
| No aparece *Send Request* en el `.rest` | Las peticiones no están separadas con `###` | Usa tres `#` |

---

## 10. Subir a GitHub

> ⚠️ **Antes del primer `git add`**, comprueba que `.env` esté en `.gitignore`. Todo lo que subas a un repositorio público lo puede ver cualquiera. Si alguna vez subiste una contraseña por error, **cámbiala**: aunque la borres después, queda en el historial de Git.

```bash
git init
git add .
git commit -m "API REST productos y usuarios con login JWT"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/proy-api-producto.git
git push -u origin main
```

`node_modules` y `.env` no se suben, porque están en `.gitignore`. Quien clone el proyecto ejecuta `npm install`, copia `.env.example` como `.env` y pone sus propios datos.

---

## Lo que viene

- **TypeScript** y **NestJS**: Nest ya trae esta misma estructura (rutas, controladores, módulos) armada.
- **Roles y permisos**: por ejemplo, un rol de administrador que pueda gestionar a todos los usuarios.
