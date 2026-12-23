# Arquitectura - Quantum / Voltus

## Actualizacion: rutas reales en Mobile

Mobile conserva `react-native-maps@1.20.1` y `Polyline`, sin añadir librerias nativas de navegacion. `Mobile/src/Model/RutasService.ts` consume `GET /api/rutas`; `Mobile/src/ViewModel/UseRutaViewModel.ts` coordina origen/destino, limpia la ruta anterior, cancela solicitudes obsoletas y expone carga/error. Las pantallas de Estaciones y Talleres solo presentan la geometria recibida.

El modulo `Backend/src/modulos/Rutas/` valida coordenadas y consulta OSRM. Usa `OSRM_URL` como servidor principal y `OSRM_FALLBACK_URL` como respaldo. La cancelacion en Mobile usa `signal.aborted` en lugar de `AbortSignal.throwIfAborted()`, porque esta ultima API no esta disponible de forma confiable en Expo SDK 54.

## Actualizacion: mejoras visuales y de UX en Mobile (diciembre de 2026)

Los cambios siguientes pertenecen exclusivamente a `Mobile/`; no modifican Backend, PostgreSQL ni
`Frontend/` web.

- `VehiculosScreen.tsx` conserva el flujo View -> Model (`VehiculosService` y `ColoresService`) y
  ahora resuelve las fotografias desde `Mobile/assets`. El detalle de cada vehiculo mantiene sus
  colores y ficha tecnica, y su galeria local usa un `ScrollView` horizontal con gestos, botones de
  flecha, indicadores, autoplay cada 4 segundos, ciclo circular y pausa temporal al interactuar.
  El intervalo y el timeout de reanudacion se limpian cuando el componente se desmonta.
- Las cards del catalogo movil presentan la imagen en la zona superior, una separacion horizontal
  negra de 1px y el bloque de informacion debajo. El cambio es visual: no altera colores,
  seleccion, precios de venta, navegacion ni acciones existentes.
- `ReservasScreen.tsx` mantiene el `class component` y el endpoint existente `POST /api/reservas`.
  La confirmacion es una `Modal` centrada con `ScrollView`, cierre con `X`, datos reales, QR completo
  y boton para descargar PNG. `ReservaQr.tsx` sigue generando la matriz QR a partir del codigo real;
  `react-native-view-shot` captura el marco blanco y `expo-media-library` solicita permiso y guarda
  la imagen en la galeria. No se agrego logica de pago ni se cambio el contenido del QR.
- El login Mobile conserva OAuth y su Client ID. Solo se reordeno la presentacion para mostrar
  Google sobre el login. El FAB del chatbot conserva su comportamiento y agrega un borde negro de
  1px.
- Los mapas de Cliente conservan `react-native-maps`, OSRM, geolocalizacion, marcadores y rutas.
  Los contenedores visuales de `EstacionesScreen_usuario_vehiculo` y
  `TalleresScreen_usuario_vehiculo` usan ahora la misma referencia de 640px para facilitar el
  desplazamiento vertical.

### Dependencias Mobile incorporadas para la descarga del QR

Las unicas dependencias nuevas para esta mejora son las versiones compatibles con Expo SDK 54:

| Paquete | Version | Uso |
|---|---:|---|
| `react-native-view-shot` | `4.0.3` | Capturar el QR renderizado como PNG |
| `expo-media-library` | `~18.2.1` | Solicitar permiso y guardar el PNG en la galeria |

Ambas permanecen dentro de la capa de presentacion movil. El backend no recibe ni procesa el
archivo descargado.

### Actualizacion visual del frontend web (noviembre de 2026)

El contenedor `.espacio-privado` reune el diseno visual de cliente y administrador: fondo general `#e1ffbd`, tarjetas con relleno `#edf7f5`, texto negro en negrilla, franja verde superior, sombras suaves y lineas separadoras. El sidebar mantiene sus opciones por rol. Los iconos usan contenedores blancos con borde negro y radio de 16px; los datos de rutas usan bordes negros redondeados.

En `PaginaInicioCliente.tsx`, el mismo tratamiento visual se aplica al vehiculo propio, acciones rapidas, estaciones cercanas, historial de cargas y ruta inteligente. `EncabezadoSeccion` y `EncabezadoPrivado` muestran titulos en mayusculas y en una sola linea horizontal con truncado responsive.

Documento de referencia para que una IA (u otro desarrollador) entienda rapidamente **como esta armado** el proyecto antes de tocar c�digo.

> **Nota de naming**: La marca/producto que muestra la UI se llama **Voltus**, pero el nombre interno del proyecto y la base de datos es **Quantum**. App movil = **QuantumApp**. Ver `React Navigation` para la app movil y un SPA propio para web.

---

## 1. Resumen de alto nivel

Monorepo con **tres subproyectos separados** (cada uno muy independiente, con su propia node_modules y, en algunos casos, su propio repo git):

| Carpeta | Tipo | Stack | Estado |
|---------|------|-------|--------|
| `Backend/` | API REST | Node.js + Express 5 + TypeScript + PostgreSQL | **Activo**, conectado a la BD |
| `Mobile/` | App movil (la app real) | Expo SDK 54 + React Native + TypeScript | **Activo**, consume la API |
| `Frontend/` | Frontend web (SPA) | Vite + React 19 + TypeScript | Parcialmente construido, consume la API |
| `docs/` | Documentacion | Markdown | Documentacion de contexto |

**Comunicacion**: `Mobile/` y `Frontend/` llaman a `Backend/` via **REST JSON** (axios en Mobile, fetch en Frontend-web). El backend es la unica fuente de verdad contra la BD.

**DB**: el backend consume **PostgreSQL `QuantumSystemDB`** (driver `pg`, puerto 5432; ver `docs/base-datos.md`).

> **Estado de la migracion**: la base se migro a **PostgreSQL `QuantumSystemDB` + pgvector** de manera **local** (embeddings de Gemini poblados) y el **backend ya la consume** via la capa `src/DB/pg.ts` (ex `mysql.ts`). Pendiente: subir a Supabase (plan Free) y conectar el backend en Render (seccion 6 de `docs/Decisiones-tecnicas.md`).

---

## 2. Arquitectura del Backend (`Backend/`)

### 2.1 Patron general: **por modulo con CRUD generico**

Cada entidad vive en `src/modulos/<Entidad>/` y sigue la misma estructura de 3 archivos:

```
src/modulos/<Entidad>/
├── index.ts          # "Fabrica": inyecta la DB y exporta el controlador instanciado
├── controlador.ts    # factory `export default function (dbInyectada?)`
│                     #   define TABLA y CAMPO_ID como constantes, expone CRUD
└── rutas.ts          # express.Router, handlers que responden via red/respuestas
```

**Patron de inyeccion de DB**: el controlador recibe la DB como parametro (`dbInyectada`), permitiendo pasar una DB mock en tests. El `index.ts` de cada modulo siempre hace:

```ts
import db from '../../DB/pg';
import crearControlador from './controlador';
const controlador = crearControlador(db);
export default controlador;
```

**Duplicar una carpeta = crear un nuevo modulo CRUD** (decision de diseno central).

### 2.2 Capas y flujo de una peticion

```
HTTP request
   → app.ts (middleware globales: morgan, express.json)
   → rutas.ts del modulo (express.Router)
   → controlador.ts (logica, usa TABLA/CAMPO_ID)
   → DB/pg.ts (helpers promisificados sobre el pool)
   → PostgreSQL
   → la respuesta se envuelve en red/respuestas (sobre JSON uniforme)
```

### 2.3 Mapa de archivos del Backend (`src/`)

| Archivo | Rol |
|---------|-----|
| `index.ts` | Entry point: lee `port` de la app y levanta el servidor |
| `app.ts` | Crea la app Express, monta middlewares y TODAS las rutas, monta el manejador global de errores al final |
| `config.ts` | Lee `.env` (PORT, PG*, `JWT_SECRET`/`JET_SECRET`, `JWT_EXPIRACION`, `CORS_ORIGINS`). Usa `dotenv` |
| `DB/pg.ts` | Pool PostgreSQL + 7 helpers genericos de query |
| `auth/index.ts` | JWT + autorizacion: `asignarToken`, `autenticar`, `soloAdmin` |
| `middleware/errors.ts` | Fabrica de errores con `statusCode` opcional |
| `red/respuestas.ts` | Sobre de respuesta `success`/`error` |
| `red/errors.ts` | Middleware global que captura `next(error)` y responde |
| `modulos/auth/` | Login/registro/Google/sesion (JOIN Usuarios+Roles, bcrypt 10, JWT 8h) |
| `modulos/Usuarios/` | CRUD Usuarios **solo admin** (bcrypt 10, respuestas sin hash) |
| `modulos/Vehiculos/` | CRUD Vehiculos |
| `modulos/Estaciones_Carga/` | CRUD Estaciones_Carga |
| `modulos/Servicios_Tecnicos/` | CRUD Servicios_Tecnicos |
| `modulos/Productos/` | CRUD de productos propios del rol Comerciante; GET público de productos disponibles |
| `modulos/Colores/` | CRUD Colores |
| `modulos/Reservas/` | CRUD Reservas (POST con defaults Fecha_Reserva=hoy, Estado='Pendiente') |
| `modulos/Vehiculos_Colores/` | CRUD N:M Vehiculos↔Colores (listar, por vehiculo, por color, crear, eliminar) |
| `modulos/Clientes/` | CRUD sobre la tabla `Roles` (apunta a Roles; ver gotchas) |

#### Que hace cada carpeta/archivo del Backend

Flujo de una peticion: `index.ts` -> `app.ts` (middleware + montaje de rutas) -> `modulos/X/rutas.ts` -> `modulos/X/controlador.ts` -> `DB/pg.ts` -> PostgreSQL. Los errores vuelven por `red/errors.ts` usando el sobre uniforme `{error, status, body}`.

| Carpeta / archivo | Que hace |
|---|---|
| `src/index.ts` | Arranque: lee el puerto de `app.get('port')` y hace `listen`. |
| `src/app.ts` | Arma la app Express: `helmet`, `cors` con allowlist, `morgan('dev')`, `express.json({limit:'100kb'})`, `urlencoded` y rate limits; monta cada router bajo `/api/*` y al final el middleware de errores. Aqui se ve de un vistazo que modulos existen. El login permite **6 fallidos/15 min** (`skipSuccessfulRequests` + reset tras un 200), el registro 20/15 min y el chatbot 30/min; login/registro usan claves prefijadas distintas en `Rate_Limits`. |
| `src/config.ts` | Configuracion unica desde `.env` (con defaults): puerto HTTP 4000, secreto JWT y credenciales PG (host, user, password, database `QuantumSystemDB`, port 5432). |
| `src/DB/pg.ts` | **Unica capa de acceso a datos.** Un `Pool` de `pg` con reconexion automatica (`SELECT 1` cada 2 s si falla) y helpers genericos: `todos`, `uno`, `agregar`, `actualizar`, `eliminar`, `query`, `ejecutar`. Escapa identificadores con comillas, filtra `undefined` y castea `::vector` cuando el valor viene como `{vector}`. Tambien fuerza `DATE` a string para no romper el contrato con los frontends. |
| `src/modulos/` | **Un CRUD por tabla**, cada uno en su carpeta con 3 archivos: `index.ts` (factory `crearControlador(db)` que recibe la DB inyectada), `rutas.ts` (Router + handlers con `try/catch -> next(error)`) y `controlador.ts` (logica de negocio, constantes `TABLA`/`CAMPO_ID`, funciones `camelCase`). Modulos: `auth`, `Usuarios`, `Clientes`, `Vehiculos`, `Colores`, `Vehiculos_Colores`, `Reservas`, `Estaciones_Carga`, `Servicios_Tecnicos`, `Chatbot`. Anadir un modulo = duplicar carpeta. |
| `src/red/respuestas.ts` | El sobre JSON uniforme: `success(req,res,body,status)` y `error(...)` -> siempre `{error, status, body}`. |
| `src/red/errors.ts` | Middleware final de Express: loguea el error y lo traduce con `respuesta.error` usando `err.statusCode` (o 500). |
| `src/middleware/errors.ts` | Fabrica `error(mensaje, codigo)` que crea `Error` con `statusCode`, para lanzar errores con codigo desde cualquier controlador. |
| `src/auth/index.ts` | Envuelve JWT: `asignarToken` (firma con expiracion), cookie httpOnly `quantum_token`, `autenticar` (header o cookie) y `soloAdmin` (consulta el rol en la BD y exige administrador). |
| `src/ia/` | **Capa de IA con proveedor intercambiable.** `index.ts` es el selector (lee `CHAT_PROVEEDOR` del `.env`: `gemini` \| `deepseek`) y expone `estado()` para `GET /api/chatbot/estado`. `gemini.ts` y `deepseek.ts` implementan el contrato de `tipos.ts` (que define `Proveedor`, `MensajeConversacion` y el lector SSE compartido `leerSSE`). El nombre del modelo **siempre** viene del `.env`, nunca hardcodeado. |
| `src/embeddings/index.ts` | Genera vectores de 768 dims para poblar la columna `embedding` al guardar (POST/PUT). Tiene una **allowlist** `COLUMNAS_POR_TABLA` para `Vehiculos`, `Servicios_Tecnicos`, `Estaciones_Carga` y `Productos`, además de una **denylist** de regex (correo, 7-14 digitos, claves) que aborta el envio de datos personales. Si falta la API key devuelve `null` con warning y **no genera vectores falsos**. |
| `src/rag/index.ts` | Recuperacion de contexto para el chatbot: vectoriza la pregunta con el mismo embedder, busca por coseno (`<=>`) en las tablas de la allowlist, filtra por umbral y corta en `top_k`, y convierte cada fila en una frase legible con etiquetas en lenguaje natural. Incluye `Productos` filtrando stock/disponibilidad, la denylist de prompt injection y serializa cada valor del contexto como texto literal entre comillas (omite valores sospechosos). |
| `src/modulos/Chatbot/` | Combina RAG + IA: `/estado` (proveedor, modelo, si hay clave, si el RAG esta operativo), `/` (respuesta completa con el sobre JSON) y `/stream` (SSE con `X-Accel-Buffering: no` para que los proxies no buffereen). |
| `scripts/vectorizar_datos.ts` | Script one-off que (re)genera los embeddings de las tablas permitidas; comparte la misma logica y modelo que `src/embeddings`. |
| Raiz (`package.json`, `tsconfig.json`, `.env.example`) | `npm run dev` = `nodemon --exec ts-node src/index.ts`. `dotenv` esta en `dependencies` (necesario en runtime). |

**Regla de dependencias**: `app.ts -> modulos/*/rutas -> index (factory) -> controlador -> DB/pg`. Los controladores nunca escriben SQL directamente; `ia/`, `embeddings/` y `rag/` son servicios que solo los modulos consumidores (Vehiculos, Reservas, Chatbot) importan.

### 2.4 Detalle de la capa DB (`src/DB/pg.ts`)

Un **pool** PostgreSQL con los mismos 7 helpers que tenia la capa MySQL (misma interfaz, misma inyeccion de DB):
- Los **identificadores** (tablas/columnas) se citan con **comillas dobles** (`"Vehiculos"`, `"Nombre_Modelo"`), obligatorio en Postgres por los nombres mixtos.
- Los **valores** usan parametros posicionales `$1, $2...`. En las queries en crudo, `??` se convierte en identificador y `?` en parametro (misma escritura que antes).
- `agregar` hace `INSERT ... ON CONFLICT DO NOTHING` (equivalente al upsert de MySQL) e ignora valores `undefined`.
- El tipo `DATE` se devuelve como texto `YYYY-MM-DD`.
- Si `connect` falla, reintenta cada **2 segundos** (`pool` con auto-reconexion).

| Funcion | SQL resultante |
|---------|----------------|
| `todos(tabla)` | `SELECT * FROM "tabla"` |
| `uno(tabla, campoId, id)` | `SELECT * FROM "tabla" WHERE "campoId" = $1` (devuelve la primera fila) |
| `agregar(tabla, data)` | `INSERT INTO "tabla" (cols) VALUES ($1..) ON CONFLICT DO NOTHING` |
| `actualizar(tabla, campoId, id, data)` | `UPDATE "tabla" SET "col" = $1.. WHERE "campoId" = $n` |
| `eliminar(tabla, campoId, id)` | `DELETE FROM "tabla" WHERE "campoId" = $1` |
| `query(tabla, consulta)` | `SELECT * FROM "tabla" WHERE "col" = $1..` (devuelve la primera fila) |
| `ejecutar(sql, valores)` | Query libre (auth/login JOIN, Vehiculos_Colores) |

Uso de `??` para identificadores y `?` para valores: **antisiSQL-injection**.

### 2.5 Autenticacion (JWT)

`src/auth/index.ts`:
- `asignarToken(data)`: `jwt.sign(data, secret, { expiresIn: '8h' })` con algoritmo HS256.
- `autenticar(req, res, next)`: extrae el token del header `Authorization: Bearer <token>` o de la cookie `quantum_token`, lo verifica y lo adjunta a `req.user`.
- `soloAdmin(req, res, next)`: valida el token, consulta `Usuarios + Roles` en la BD y exige `id_rol === 1` o rol `admin`/`administrador` (401 si no hay token/usuario, 403 si el rol no es admin).

Secret tomado de `config.jwt.secret` = `JWT_SECRET` o el legado `JET_SECRET`; si falta en desarrollo se genera uno aleatorio temporal. En produccion, si falta `JWT_SECRET`, el backend **lanza error al arrancar**. `JWT_EXPIRACION` (por defecto `8h`) controla la caducidad; `GET /api/auth/sesion` revalida al usuario contra la BD.

## 7. Gestion de imagenes del sistema

Para las imágenes del catálogo (vehículos), se adopta el siguiente criterio:

- **No guardar binarios en PostgreSQL** (`bytea` ni Large Objects). Estos binarios, si se incluyen en `pg_dump`, se restauran dentro del cluster y aumentan innecesariamente el tamaño de la base.
- **Usar Supabase Storage** (S3-compatible) para el almacenamiento físico. Los **metadatos** (ruta, nombre, tamaño) permanecen en PostgreSQL.
- **Guardar solo la URL** en la base de datos. En desarrollo local: archivos en `Backend/public/imagenes/vehiculos/` con URL `http://localhost:4000/imagenes/vehiculos/<archivo>`. En producción: bucket público `vehiculos` en Supabase Storage con su URL pública.
- **Esquema propuesto:**
  - `Opción A` (actual/principal): añadir `imagen_url TEXT` a la tabla `"Vehiculos"`.
  - `Opción B` (galería): crear `"Vehiculo_Imagenes"` (`id_imagen`, `id_vehiculo` FK, `url`, `es_principal`, `orden`) para soportar múltiples fotos por vehículo.

**Recomendación:** iniciar con **Opción A**. El frontend debe mostrar `imagen_url` si existe, o el placeholder actual si está vacío.

Más detalles en `docs/Decisiones-tecnicas.md`, sección **"9. Gestión de imágenes del sistema"**.

---

### 2.6 Sobre de respuesta uniforme

Todas las respuestas pasan por `red/respuestas.ts`:

```json
{ "error": bool, "status": int, "body": <payload o mensaje> }
```

- `success(req, res, mensaje, statusCode=200)`
- `error(req, res, mensaje, statusCode=500)`

Los errores se loguean con `red/errors.ts` (`console.log('[error]', err)`) y responden con `err.message` y `err.statusCode || 500`.

### 2.7 Modulos individuales

#### Modulo `auth`
- `POST /login`: busca por `correo`, hace JOIN `Usuarios INNER JOIN Roles` para obtener `rol` (el `Nombre` del rol), compara la contrasena con `bcrypt.compare` (hash falso cuando no hay usuario, para igualar tiempos), rehashea si el coste es menor a 10, devuelve `{ token, usuario }` (sin el hash) y setea la cookie httpOnly.
- `POST /registro`: crea el usuario siempre con rol Cliente, hashea con bcrypt 10 antes de chequear duplicados y devuelve `{ token, usuario }`. Responde `409` generico si el correo ya existe.
- `POST /google`: recibe el ID token de Google Identity Services, valida firma, audiencia y correo verificado con `google-auth-library`, busca el correo existente o crea un usuario Cliente con una contrasena aleatoria y devuelve `{ token, usuario }` con la misma cookie httpOnly.
- `POST /logout`: limpia la cookie `quantum_token`.
- `GET /sesion`: revalida el JWT (header o cookie) contra la BD (`auth.autenticar`) y devuelve `{ usuario }` actualizado.

#### Modulo `Usuarios`
- CRUD completo **solo admin**; las rutas usan `router.use(auth.soloAdmin)`.
- En `agregar` y `actualizar` hashea la contrasena con `bcrypt` (salt 10). En `actualizar`, el cambio de contrasena es condicional (solo si viene `body.contrasena`).
- Los `GET` devuelven solo `id_usuario`, `nombre_usuario`, `correo` e `id_rol` (nunca el hash). `id_usuario` del body se ignora (sin mass assignment).

#### Modulo `Vehiculos`
- CRUD completo; los mutadores (POST/PUT/DELETE) requieren rol admin.
- **GET (todos/uno) enriquece** cada vehiculo con un array `colores` obtenido de la tabla N:M `Vehiculos_Colores` (JOIN con `Colores`). POST/PUT **persisten `Precio_USD`** (renombrado de `Precio_Bs` y agregado al controlador).

#### Modulo `Vehiculos_Colores` (N:M)
- CRUD para la tabla `Vehiculos_Colores` (PK compuesta `id_vehiculo`+`id_color`), que **no se ajusta al CRUD generico** de un solo `CAMPO_ID`:
  - `todos()` → lista pares.
  - `coloresDeVehiculo(id)` → JOIN con `Colores` (`SELECT c.id_color, c.Color`).
  - `vehiculosDeColor(id)` → JOIN con `Vehiculos` (`id_vehiculo`, `Nombre_Modelo`).
  - `agregar(body)` → upsert (`db.agregar`, sin duplicados).
  - `eliminar(idVehiculo, idColor)` → DELETE por par exacto (usa `db.ejecutar`).

#### Modulo `Estaciones_Carga` / `Servicios_Tecnicos`
- CRUD completo, ambos id�nticos en estructura (mismos campos: direccion, latitud, longitud, horarios, telefono, Estado).

#### Modulo `Colores`
- CRUD completo sobre la tabla `Colores` (`id_color`, `Color`).

#### Modulo `Reservas`
- CRUD completo sobre la tabla `Reservas`. El POST usa defaults `Fecha_Reserva`=hoy y `Estado`='Pendiente' si no vienen. Campos: `nombres`, `apellidos`, `cedula_identidad`, `modelo`, `color` (FK → `Colores.id_color`).

#### Modulo `Clientes`
- CRUD sobre la tabla **`Roles`** (`id_rol`, `Nombre`). Antes apuntaba a la tabla `roles` con firmas rotas; quedaron alineadas con el resto de modulos (incluye PUT). El frontend no lo consume.

### 2.8 Configuracion (`config.ts` + `.env`)

```env
PORT=4000
PGHOST=localhost
PGUSER=postgres
PGPASSWORD=123456
PGDATABASE=QuantumSystemDB
PGPORT=5432
```

Defaults del codigo (si falta la var): puerto HTTP `4000`, host `localhost`, user `postgres`, password `''`, db `QuantumSystemDB`, puerto PG `5432`.

`dotenv` esta en **dependencies** y se carga con `require('dotenv').config()`. Hay `.env.example` en `Backend/`, `Frontend/` y `Mobile/` con las variables necesarias.

---

## 3. Arquitectura de la app movil (`Mobile/`)

App **React Native / Expo** (QuantumApp), SDK 54, React 19.1, RN 0.81. Es la app movil real del proyecto.

### 3.1 Estructura MVVM-lite

```
Mobile/src/
├── Config/
│   └── api.ts                     # Detecta la IP del host y construye API_URL
├── Model/                         # Tipos + servicios HTTP
│   ├── Usuario.ts                 # Tipos (Usuario, AuthResponse, Credenciales)
│   ├── AuthService.ts             # axios → /auth/login, /auth/registro
│   ├── EstacionesService.ts       # axios → /estaciones-carga
│   ├── TalleresService.ts         # axios → /servicios-tecnicos
│   ├── ColoresService.ts          # axios → /colores
│   ├── VehiculosService.ts        # axios → /vehiculos (GET lista, incluye Precio_USD)
│   └── ReservasService.ts         # axios → /reservas (POST guarda reserva)
├── ViewModel/                     # Hooks de logica/estado
│   ├── AuthViewModel.tsx          # AuthContext + useAuth()
│   └── Usetalleresviewmodel.ts    # useTalleresViewModel (ubicacion, filtros, distancia)
├── View/
│   ├── Navigation/AppNavigator.tsx  # Tabs por rol (react-navigation)
│   ├── components/                # LoginButton, LogoutButton, Saludo
│   └── Screens/
│       ├── Usuario_posible_comprador/    # Invitado: Inicio, Vehiculos, Reservas
│       ├── Usuario_Vehiculo_electrico/   # Cliente: Inicio, Estaciones, Talleres, Emergencias
│       └── Usuario_Administrador/        # Admin: Inicio, Usuarios
└── styles/                        # Un *.styles.ts por pantalla (StyleSheet.create)
```

#### Que hace cada carpeta/archivo de Mobile

Flujo: `App.tsx` -> `View/Navigation/AppNavigator` -> `View/Screens` -> `ViewModel` -> `Model` -> axios -> Backend, con los estilos en `src/styles/`.

| Carpeta / archivo | Que hace |
|---|---|
| `App.tsx` | Raiz minima: solo monta `<AppNavigator />`. |
| `src/Config/api.ts` | Detecta la IP del host de Expo (`Constants.expoConfig.hostUri`) y exporta `API_URL = http://<host>:4000/api`, con fallback a `localhost:4000` para web/emulador. |
| `src/View/` | **Capa de presentacion (solo JSX).** `Navigation/AppNavigator.tsx` monta `SafeAreaProvider` -> `AuthProvider` -> `NavigationContainer` -> `Tab.Navigator`, y declara las tabs **condicionalmente segun el rol** (`esInvitado` / `esCliente` / `esAdministrador`) con iconos de `MaterialCommunityIcons` y una tab bar flotante; el `Chatbot` se monta una vez fuera del navigator. `Screens/` agrupa las pantallas por rol: `Usuario_posible_comprador/` (Inicio, Vehiculos, Reservas), `Usuario_Vehiculo_electrico/` (Inicio, Estaciones, Talleres, Emergencias) y `Usuario_Administrador/` (Inicio, Usuarios). `components/` tiene las piezas reutilizables: `Chatbot`, `LoginButton`, `LogoutButton`, `Saludo`. |
| `src/ViewModel/` | **Puente entre View y Model.** `AuthViewModel.tsx` es el `AuthProvider` (contexto con `usuario`, `token`, `login`, `registro`, `logout`, flags por rol, estados de carga y error) mas el hook `useAuth()`. `Usetalleresviewmodel.ts` es un ViewModel puntual de talleres. |
| `src/Model/` | **Capa de datos (axios, sin JSX).** Un service por recurso: `AuthService`, `VehiculosService`, `ReservasService`, `ColoresService`, `EstacionesService`, `TalleresService`. Todos usan `Config/http.ts`, que agrega `Authorization: Bearer` desde `Config/token.ts` (token en memoria). Devuelven el campo `body` del sobre (ej. `response.data.body` en login). `Usuario.ts` contiene las interfaces (`Usuario`, `AuthResponse`, `Credenciales`). |
| `src/styles/` | Un `*.styles.ts` por pantalla/componente con `StyleSheet.create`, mas la paleta compartida exportada desde aqui. Los estilos no viven en el JSX. |
| `src/stubs/react-native-maps.web.tsx` | Stub de `MapView`/`Marker` para que la app compile en web, donde la libreria nativa no existe. |
| `assets/` | Imagenes de la app (iconos, splash, logos). |
| Raiz (`app.json`, `babel.config.js`, `metro.config.js`, `tailwind.config.js`, `global.css`, `tsconfig.json`) | Configuracion Expo/Metro. `metro.config.js` inyecta el stub de mapas en web y registra NativeWind (`global.css` esta comentado: NativeWind esta instalado pero **no se usa**). `npm run lint` = eslint + prettier check. |

**Regla de dependencias**: `View -> ViewModel -> Model`. Las pantallas no llaman axios directamente. Gotchas: el token se guarda en memoria (`Config/token.ts`) y se envia via interceptor; se pierde al reiniciar la app, asi que hay que volver a login. `ReservasScreen` es la unica pantalla que es class component en lugar de hook funcional.

### 3.2 Prueba local con Expo Go

La app movil usa **Expo SDK 54**. El Expo Go instalado en el telefono debe coincidir con ese SDK; el Expo Go actual puede mostrar incompatibilidad si solo soporta SDK 58. En Android se puede descargar la version compatible desde [expo.dev/go](https://expo.dev/go), seleccionando SDK 54 y Android.

Flujo recomendado para probar con QR:

```powershell
cd Mobile
npx expo start --go --lan
```

El telefono y la PC deben estar en la misma red Wi-Fi. Si la red bloquea la conexion LAN, se puede iniciar Metro con `npx expo start --go --tunnel`, aunque el backend local seguira necesitando una URL accesible desde el telefono.

El archivo local `Mobile/.env` define `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_GOOGLE_CLIENT_ID`. El primero apunta al backend (`http://<ip-de-la-PC>:4000/api`) y el segundo es el Client ID publico usado por `expo-auth-session`. `.env` no se versiona.

Si aparece `Cannot find native module 'ExpoWebBrowser'`, no se debe reiniciar solamente Metro: hay que recompilar el development build con `npm run android:build`, porque el APK instalado no contiene automaticamente los modulos nativos agregados despues.

### 3.3 Detalle de capas y datos

- **Config/api.ts**: usa `Constants.expoConfig?.hostUri` para **detectar automaticamente la IP del servidor de desarrollo** y construye `API_URL = http://<host>:4000/api`. Si no hay `hostUri` (p. ej. en web), **cae a `http://localhost:4000/api`**. (Mejora vs. el IP hardcodeado que menciona el AGENTS.md; el IP estatico ya fue reemplazado.)
- **Stub de mapas en web**: `react-native-maps` es nativo y no existe en web; `metro.config.js` lo redirige (solo en plataforma `web`) a `src/stubs/react-native-maps.web.tsx`, que renderiza un placeholder. Las pantallas no se modifican.
- **Model/**: servicios axios delgados. Cada uno retorna `response.data.body` (el sobre de la API). `interfaces` reflejan fielmente las columnas de la BD.
- **ViewModel/**: `AuthViewModel` expone `AuthContext` + hook `useAuth()` con `usuario`, `token`, `login`, `registro`, `logout` y flags derivados `esInvitado`, `esCliente`, `esAdministrador`.

  > El rol se eval�a con **string** `usuario.rol?.toLowerCase()` comparandolo contra `'cliente'` y `'administrador'`. OJO: esto depende de que `Roles.Nombre` en la DB tenga exactamente esos valores en min�scula.

- **Usetalleresviewmodel.ts**: hook `useTalleresViewModel` que integra `expo-location` (permiso + coordenadas), carga talleres reales de la API, filtra por `search` y `onlyAvailable` (Estado === 'disponible'), calcula distancia **Haversine** para hallar el taller mas cercano y maneja `tallerSeleccionado`/`tallerRuta`.

### 3.3 Navegacion por rol (`AppNavigator.tsx`)

Usa `@react-navigation/bottom-tabs`, con tab bar flotante (absolute, fondo `#0f172a`, radio 20, elevacion 12). Los **tabs cambian segun el rol** consultado desde `useAuth()`:

| Rol | Tabs |
|-----|------|
| Invitado (`esInvitado`) | Inicio, Vehiculos, Reservas |
| Cliente (`esCliente`) | Inicio Usuario, Estaciones de Carga, Talleres Autorizados, Emergencias |
| Administrador (`esAdministrador`) | Inicio Administrador, Usuarios |

Iconos con `@expo/vector-icons` (MaterialCommunityIcons). `SafeAreaProvider` envuelve todo.

### 3.4 Estado de integracion por pantalla

| Pantalla (dir Lender) | Uso de API | Notas |
|-----------------------|-----------|-------|
| `InicioScreen.tsx` (Invitado) | **Mock** (CAR_MODELS) | Catalogo Voltus |
| `VehiculosScreen.tsx` (Invitado) | **Real API** (VehiculosService GET /vehiculos + ColoresService GET /colores) | Listado + detalle; colores desde `colores[]` N:M (fallback a id_color); sin foto (placeholder) |
| `ReservasScreen.tsx` (Invitado) | **Real API** (ReservasService POST /reservas, ColoresService GET /colores, VehiculosService GET /vehiculos) | Formulario validado; modelos desde /vehiculos; sin QR (class component) |
| `InicioScreen_usuario_vehiculo.tsx` (Cliente) | **Mock** | Bateria, estaciones cercanas, historial |
| `EstacionesScreen_usuario_vehiculo.tsx` (Cliente) | **Real API** (EstacionesService) + ubicacion | Mapa, filtros, listado real |
| `TalleresScreen_usuario_vehiculo.tsx` (Cliente) | **Real API** (TalleresService + useTalleresViewModel) | Mapa, filtros, cercanos |
| `EmergenciasScreen_usuario_vehiculo.tsx` (Cliente) | **Mock** | SOS, contactos |
| `Interfaz_Administrador_Inicio.tsx` (Admin) | **Mock** | Stats, gestion contenido |
| `Interfaz_Administrador_usuarios.tsx` (Admin) | **Mock** | CRUD mock de usuarios |

**Login/registro** si tocan la API real (via AuthService). El resto es mayormente mock.

---

## 4. Arquitectura del frontend web (`Frontend/`)

SPA de **Vite + React 19 + TypeScript**. Es una app separada de la movil, con arquitectura propia **basada en componentes**.

### 4.1 Estructura (arquitectura basada en componentes)

```
Frontend/src/
├── components/           # Componentes reutilizables de la interfaz
│   ├── Chatbot.tsx              # FAB flotante + panel de chat "Asistente Quantum" (todas las interfaces)
│   ├── EncabezadoSeccion.tsx    # Titulo de seccion con enlace/contador
│   ├── LoginButton.tsx         # Boton "Cuenta" + abre LoginModal
│   ├── LoginModal.tsx          # Modal login/registro (usa useAuth)
│   ├── LogoutButton.tsx        # Boton "Salir"
│   └── Saludo.tsx              # Avatar + "Hola, {nombre}" (usa useAuth)
├── hooks/                # Hooks personalizados y logica reutilizable
│   ├── useAuth.ts              # AuthContext + createContext + hook useAuth()
│   ├── AuthProvider.tsx        # Widget de estado de auth (login/registro, flags de rol)
│   └── useDatos.ts             # useVehiculos, useEstaciones, useTalleres, useUsuarios
├── pages/                # Paginas completas del sistema (según rol)
│   ├── invitado/          # PaginaInicio, PaginaVehiculos, PaginaReservas
│   ├── cliente/           # PaginaInicioCliente, PaginaEstaciones, PaginaTalleres, PaginaEmergencias
│   └── administrador/     # PaginaPanel, PaginaUsuarios, PaginaGraficos
├── routes/               # Configuracion de las rutas de la app
│   ├── config.ts              # NAVEGACION (tabs por rol) + INICIO_POR_ROL
│   └── AppNavigator.tsx       # Shell + router por estado
├── services/             # Comunicacion con el backend/API
│   ├── apiClient.ts           # peticion() con sobre {error, status, body}
│   ├── authService.ts         # iniciarSesion, registrar (POST /usuarios + /auth/login)
│   ├── vehiculosService.ts    # GET /vehiculos + adaptar; [] si falla/vacio
│   ├── estacionesService.ts   # GET /estaciones-carga; [] si falla/vacio
│   ├── talleresService.ts     # GET /servicios-tecnicos; [] si falla/vacio
│   ├── usuariosService.ts     # GET/POST/DELETE /usuarios + adaptar; [] si falla/vacio
│   └── (mocks/ eliminado sept 2026: ya no hay fallback a mocks)
├── utils/                # Funciones auxiliares y utilidades
│   ├── roles.ts               # esRolAdministrador, esRolCliente
│   └── iniciales.ts           # obtenerIniciales
├── types/                # Interfaces y tipos de TypeScript
│   ├── Usuario.ts             # Usuario, Credenciales, DatosRegistro, RespuestaAuth, UsuarioAdministracion
│   ├── Vehiculo.ts            # Vehiculo, ColorVehiculo
│   └── EstacionesYTalleres.ts # EstacionCarga, ServicioTecnico, VelocidadCarga
├── styles/                # variables.css, base.css, componentes.css, paginas.css
└── assets/                # imagenes/iconos (hero.png, react.svg, vite.svg)
```

#### Que hace cada carpeta/archivo del Frontend web

Flujo de datos: `main.tsx` -> `App` (AuthProvider) -> `routes/AppNavigator` -> `pages` -> `hooks` -> `services` -> `apiClient` (fetch) -> Backend.

| Carpeta / archivo | Que hace |
|---|---|
| `src/main.tsx` | Punto de entrada. Monta React con `createRoot`, importa las fuentes (Inter) y los 5 CSS globales en orden. |
| `src/App.tsx` | Envoltorio raiz: solo envuelve todo en `<AuthProvider>` y monta el `AppNavigator`. |
| `src/routes/` | **Navegacion y layout.** `AppNavigator.tsx` es el "router": cabecera con nav, `<main>` con la pagina activa y `<footer>`; decide que pagina se muestra con `useState('pantalla')` + condicionales por rol. `config.ts` define el tipo `Rol` y el menu `NAVEGACION` por rol + pantalla de inicio. No usa React Router: el estado reemplaza a las rutas. |
| `src/pages/` | **Pantallas, agrupadas por rol** (`invitado/`, `cliente/`, `administrador/`). Cada `Pagina*.tsx` es una pantalla completa; consume datos via hooks y recibe callbacks (`alVerVehiculos`, `alReservar`) para navegar. `invitado/PaginaInicio.tsx` arma las 3 cards de modelo con imágenes/textos de detalle y los bloques de video. |
| `src/components/` | **Piezas de UI reutilizables y sin datos**: `LoginModal`, `LoginButton`, `LogoutButton`, `Saludo`, `EncabezadoSeccion` (titulo de seccion), `MedioVisual` (imagen/video con fallback y respeto a `prefers-reduced-motion`), `CarruselInicio`, `Chatbot` (widget flotante) y `MapaLugar` (mapa **Leaflet** con marcadores, punto del usuario y ruta; lo usan Estaciones y Talleres). |
| `src/hooks/` | **Capa de estado de React.** `useDatos.ts` contiene un hook generico `useColeccion` (carga, estado `cargando`, `actualizar`, `recargar`) y lo especial en `useVehiculos`, `useEstaciones`, `useTalleres`, `useUsuarios`. `useUbicacion` obtiene la **geolocalizacion** del navegador (`navigator.geolocation`, re-pedible con `solicitar`) y `useRutaCercana` selecciona el destino accesible con menor tiempo de viaje y calcula la ruta en auto. `AuthProvider.tsx` + `useAuth.ts` dan el contexto de sesion y los flags `esInvitado/esCliente/esAdministrador`. |
| `src/services/` | **Logica de datos pura (sin React).** Un archivo por recurso (`vehiculosService`, `reservasService`, `coloresService`, `usuariosService`, `estacionesService`, `talleresService`, `chatbotService`, `authService`). Traducen la API al modelo de la UI y devuelven `[]` si la API falla (sin mocks). `rutasService` es el unico que NO habla con el backend: consume OSRM Table y Route, con errores explicitos sin linea recta de respaldo. |
| `src/services/apiClient.ts` | **Unica capa que habla con el backend.** `fetch` a `URL_BASE` (`VITE_API_URL` o `/api`) con `credentials: 'include'` (cookie httpOnly), valida el sobre `{error, status, body}`, desenvuelve `body` y lanza errores con mensajes legibles. |
| `src/types/` | Interfaces TS del dominio de la UI: `Usuario.ts`, `Vehiculo.ts`, `EstacionesYTalleres.ts` (dos en un archivo). Evitan `any` en paginas y hooks. |
| `src/utils/` | Funciones auxiliares sin estado: `sesion.ts` (lee/escribe solo `quantum_usuario` en `localStorage`; el token vive en cookie httpOnly), `roles.ts` (`esAdministrador`/`esCliente` con fallback por `id_rol`), `iniciales.ts` (avatar con iniciales), `geo.ts` (calculo **Haversine** de distancias y formateadores km/minutos para las rutas). |
| `src/styles/` | **CSS plano global, no modulos ni CSS-in-JS.** `variables.css` (tokens/paleta), `base.css` (reset + tipografia), `componentes.css` (~918 lineas, clases BEM de componentes), `paginas.css` (~2000 lineas, estilos por pantalla), `temas.css` (variantes por rol `.aplicacion--cliente`, etc.). |
| `src/assets/` | Imagenes y videos importables por codigo (`logo_quantum.png`, `Equte volante.png`, `Pantalla nexus plus.png`, `E4 Montanero botones.png`, `video dentro del auto2.mp4`, `carga electrica2.mp4`, etc.). |
| `public/` | Archivos servidos tal cual, sin procesar (`favicon.svg`, `icons.svg`). |
| Raiz (`vite.config.ts`, `index.html`, `tsconfig.*.json`, `eslint.config.js`) | Configuracion de build de Vite (con proxy `/api` -> `localhost:4000`), HTML base, TypeScript en modo project references y ESLint. |

**Regla de dependencias**: las flechas van en un solo sentido -- `pages -> hooks -> services -> apiClient`. Las paginas nunca llaman a `fetch` ni a `apiClient` directamente, y los services nunca importan React.

### 4.2 Flujo de datos (componentes + hooks + servicios)

#### Inicio invitado: cards y videos (nov 2026)

`PaginaInicio.tsx` consume `useVehiculos()` y, para las 3 primeras filas, aplica un mapa por nombre de modelo que sustituye la imagen genérica de la API por una imagen de detalle y agrega un texto corto:

| Modelo | Imagen | Texto |
|---|---|---|
| KAIYI EQUTE | `Equte volante.png` | Confort al volante y mandos al alcance |
| NEXUS PLUS | `Pantalla nexus plus.png` | Tecnología de pantalla de última generación |
| E4 MONTAÑERO | `E4 Montanero botones.png` | Confort interior y materiales cuidados |

Los videos se centralizan en `src/config/multimedia.ts`: `videoCarga` apunta a `carga electrica2.mp4` y `videoExperiencia` a `video dentro del auto2.mp4`. `MedioVisual` reproduce el video de experiencia en `loop`, `muted` y sin control visible; la sección usa `.editorial__seccion.editorial__seccion--video` para ocupar `100vw` (full-bleed) sin `!important`. Las cards llevan borde de 2px `rgba(0,0,0,0.65)` y radio de 24px definidos en `styles/paginas.css`.

#### Estaciones del cliente: tarjetas de resumen (nov 2026)

En `pages/cliente/PaginaEstaciones.tsx`, las tarjetas "Estaciones cerca", "Puntos libres" y "Operativas" comparten estilo con las tarjetas de estación (por ejemplo, "Subestación de Villa Tunari (Cruce San Mateo)"): relleno `#9DB69D`, borde blanco de 1px, radio 12px, padding 24px, separación de 16px y texto/iconos `#1c1c1c`. Las reglas viven en `styles/diseno-privado.css` con selectores `.aplicacion--cliente .fila-estadisticas ...`.

#### Gráficos del administrador (implementado el 11 de noviembre de 2026)

`routes/config.ts` incorpora `graficos` exclusivamente al menú administrador. `AppNavigator.tsx` monta `PaginaGraficos` condicionado al rol, con el icono `ChartNoAxesCombined` de Lucide. `EncabezadoPrivado.tsx` define el título y descripción de esta pantalla.

Hay tres flujos coordinados:

```text
PaginaGraficos → GraficosReservas / GraficoEstaciones → iframe → Grafana local → fuente PostgreSQL configurada en Grafana
PaginaGraficos → InterpretacionReservas / InterpretacionEstaciones → hooks de análisis → services de análisis → apiClient → API REST → PostgreSQL
PaginaGraficos → botones de reporte → hooks de análisis → reportesService → GET /api/reportes/graficos → PostgreSQL → reportesGraficos.ts → PDFMake → descarga PDF
```

| Archivo bajo `Frontend/src/` | Responsabilidad |
|---|---|
| `pages/administrador/PaginaGraficos.tsx` | Ordena los dos paneles y las tarjetas de resultados e interpretación |
| `components/GraficosReservas.tsx` | Iframe del dashboard `ad5j5kw`, panel `panel-1` |
| `components/GraficoEstaciones.tsx` | Iframe del dashboard `add5j8r`, panel `1` |
| `components/InterpretacionReservas.tsx` | Cifras, preferencias de modelos, máximos diarios y seguimiento pendiente |
| `components/InterpretacionEstaciones.tsx` | Total, distribución de estados e interpretación del catálogo de estaciones |
| `hooks/useAnalisisReservas.ts`, `hooks/useAnalisisEstaciones.ts` | Consulta inicial, reintentos cada 10 segundos tras finalizar cada petición y limpieza al desmontar |
| `services/analisisReservasService.ts`, `services/analisisEstacionesService.ts` | Consultan los endpoints existentes y calculan resúmenes, propagando errores |
| `styles/graficos.css` | Tarjetas, estados vacíos, cifras e iframes adaptables, según los tokens visuales existentes |
| `services/reportesService.ts` | Consume el endpoint administrativo de reportes y recibe las tablas sin datos personales |
| `utils/reportesGraficos.ts` | Construye y descarga el PDFMake con tabla, descripción analítica, franja verde oscura y estilos del administrador |
| `config/grafana.ts` | Centraliza las URLs compartidas por los iframes de Grafana |

Los reportes PDF no capturan el iframe ni reconstruyen una imagen del gráfico. El backend consulta la misma base PostgreSQL del proyecto y entrega filas agregadas o detalladas según el panel: reservas por fecha/modelo/estado, modelos por cantidad y estados de estaciones. PDFMake presenta esa tabla y una descripción determinista debajo, con descarga directa desde el navegador. La ruta exige rol administrador y mantiene el sobre JSON uniforme.

Las URLs de Grafana están centralizadas en `Frontend/src/config/grafana.ts` y son reutilizadas por los cuatro componentes iframe. Apuntan a `http://localhost:3000` y solicitan tema oscuro, rango `now-30d` a `now` y `refresh=10s` cuando corresponde. Los reportes no extraen datos del iframe: consultan PostgreSQL a través de `/api/reportes/graficos`, respetando la separación frontend → services → API → DB. PDFMake se usa únicamente para presentar y descargar el resultado.

La restricción por rol pertenece a la navegación web y no sustituye la autorización en Grafana. No hay proxy autenticado ni inicio de sesión único. Detalles de configuración y límites en [Plan-Grafana.md](Plan-Grafana.md).

```
pages (React) → hooks (useDatos/useAuth) → services (fetch) → Backend
                     │
                     └── utils (roles, iniciales)
```

Las paginas **no hacen fetch directamente**: consumen hooks custom que envuelven a los services. Los services son el unico punto que toca la API (`apiClient.peticion`) y **desde sept 2026 no caen a mocks**: si la peticion falla o devuelve una lista vacia devuelven `[]` (la UI muestra listas vacias, no datos falsos). Las `types/` son el contrato compartido entre pages, hooks y services.

### 4.3 Comunicacion con el backend

- `services/apiClient.ts`: `fetch` al `URL_BASE` + `ruta`. Parse el sobre `{error, status, body}`; si `error === true` lanza `Error` con el mensaje.
- `URL_BASE` = `import.meta.env.VITE_API_URL || '/api'`.
- En desarrollo, Vite (via `vite.config.ts` proxy) **reenvia `/api` a `http://localhost:4000`**, evitando CORS.
- `services/*Service.ts` **lee el body de la API; si la respuesta esta vacia o la peticion falla, devuelve `[]`** (sin mocks desde sept 2026).
- `apiClient.peticion` usa `credentials: 'include'` para enviar la cookie httpOnly `quantum_token` al backend.

### 4.4 Registro en el web (importante)

`authService.registrar` hace:
1. `POST /usuarios` con `{ nombre_usuario, correo, contrasena, id_rol: 2 }` (rol cliente).
2. Luego `POST /auth/login` y devuelve `{ token, usuario }`.

### 4.5 Routing/navegacion del web

`routes/AppNavigator.tsx` es un SPA con **navegacion por estado** (no usa react-router). La config de rutas vive en `routes/config.ts` (`NAVEGACION` por rol e `INICIO_POR_ROL`). El rol se calcula con `useAuth()` (flags `esInvitado/esCliente/esAdministrador`) y se renderiza un set de pantallas segun rol, con `pantallaActual` controlado por `useState`. Iconos con `lucide-react`.

**Chatbot global**: el componente `components/Chatbot.tsx` se monta **una sola vez** en `AppNavigator.tsx` (como hermano del `<footer>`, detras del `</div class="aplicacion">`), por lo que aparece en **todas las paginas y los 3 roles** (invitado, cliente, administrador). Es un FAB flotante verde (abajo a la derecha, `z-index: 80`) que abre un panel de chat "Asistente Quantum" con burbujas, hora de envio y saludo inicial. Al igual que el chatbot del movil, es **100% visual**: no consume API ni responde aun (el "cerebro" RAG + Gemini sigue pendiente, ver seccion 6 de `docs/Decisiones-tecnicas.md`).

### 4.6 Autenticacion (contexto + hook)

`hooks/AuthProvider.tsx` (widget) expone el hook `useAuth()` (definido en `hooks/useAuth.ts`) con: `usuario`, `token`, `cargandoLogin/Registro`, `errorLogin/Registro`, `iniciarSesion`, `registrar`, `cerrarSesion` y los flags derivados. El rol se infiere con una logica robusta en `utils/roles.ts`: `id_rol === 1` → admin; de lo contrario busca en el string `rol` coincidencias (`'admin'`, `'client'`, `'usuario'`, `'user'`).

---

## 5. Flujo de autenticacion (extremo a extremo)

1. **Cliente** ingresa `correo` + `contrasena` en la UI (Mobile `LoginButton` / web `LoginModal`).
2. El **AuthProvider**/hook `useAuth` llama al service de auth (fetch).
3. **Backend** `POST /api/auth/login` busca en `Usuarios` JOIN `Roles`, valida con `bcrypt.compare`, genera JWT y devuelve `{ token, usuario }`.
4. La UI guarda el `usuario` en el contexto y en `localStorage`; el **token queda en la cookie httpOnly** que seteo el backend. Al recargar, `GET /auth/sesion` restaura el usuario desde la cookie.
5. El backend valida el JWT en las rutas protegidas (`auth.soloAdmin` consulta el rol en la BD).
6. El logout llama a `POST /auth/logout` (limpia la cookie) y borra el usuario local (vuelve a invitado).

> **OJO**: el **web** envia el token en cookie httpOnly (`credentials: 'include'`). El **movil** lo envia en `Authorization: Bearer` desde `Config/http.ts`.
>
> **Registro (web, oct 2026)**: `POST /auth/registro` crea la cuenta con rol Cliente pero **NO inicia sesion**; `registrar()` en `AuthProvider.tsx` descarta el `{token, usuario}` de la respuesta. La UI muestra una pantalla de **"Registro exitoso"** (`LoginModal.tsx`, estado `exito`) y el usuario debe entrar manualmente con sus credenciales. Asi el admin creado por `PaginaUsuarios` y el cliente auto-registrado siguen flujos equivalentes.

---

## 6. Decisiones de arquitectura clave (resumen)

1. **Backend**: CRUD generico por modulo con inyeccion de DB. Duplicar carpeta = nuevo modulo.
2. **Sobre de respuesta uniforme** `{error, status, body}` en toda la API.
3. **JWT con expiracion de 8h** + bcrypt (salt 10) para contrasenas.
4. **Mobile**: MVVM-lite con `AuthContext`; navegacion por tabs condicionada al rol.
5. **Web**: arquitectura basada en componentes (`components/pages/hooks/services/utils/types/routes`). Las paginas consumen hooks (`useDatos.ts`) que envuelven a los services (`apiClient.ts`); desde sept 2026 **sin fallback a mocks** (devuelven `[]` si falla/vacio) y enviando el token en cookie httpOnly. El admin hace CRUD real de usuarios.
6. **Paleta de colores** compartida (GREEN `#2fb676`, BLUE `#4D9FFF`, BG `#0A0F1E`, etc.), ver `docs/Decisiones-tecnicas.md`.

---

## 7. Referencias cruzadas

- **Esquema de la BD**: `docs/base-datos.md`
- **Endpoints** (metodos, rutas, body, respuestas): `docs/Api.md`
- **Funcionalidades por rol**: `docs/Funcionalidades.md`

## Actualización visual — diciembre de 2026

El contenido principal autenticado del frontend web (`.contenido__cuerpo`) incorpora una capa
visual basada en `docs/DESIGN TESLA.md`: fondo claro, superficies off-white, tipografía Inter,
radios compactos, bordes suaves, sombras discretas y azul eléctrico reservado para acciones
primarias. El alcance incluye Cliente, Administrador, Comerciante y Auxiliar Vial. Los selectores
están limitados al contenido y no modifican el sidebar, la navegación ni las páginas públicas.

Los reflejos Web siguen restringidos a Cliente y Administrador; Comerciante y Auxiliar Vial reciben
el rediseño base, pero no las capas luminosas.

En Mobile, Estaciones usa las mismas dimensiones de mapa que Talleres (640 de alto, radio 16 y
margen superior 16). Las tarjetas de Inicio Usuario, Estaciones y Talleres incorporan `cardDivider`.
Mobile no usa el diseño Tesla.
- **Stack y decisiones detalladas**: `docs/Decisiones-tecnicas.md`

## Actualización final — noviembre de 2026

### Catálogo web de repuestos

La navegación de Cliente y Comerciante incorpora `repuestos` en
`Frontend/src/routes/config.ts` y renderiza `PaginaRepuestos` desde
`Frontend/src/routes/AppNavigator.tsx`. La pantalla consulta el catálogo público persistido
en PostgreSQL mediante `productosService.ts`, sin datos estáticos.

El flujo del catálogo es:

```text
PaginaRepuestos -> productosService -> apiClient -> Productos/rutas.ts -> Productos/controlador.ts -> PostgreSQL
```

`GET /api/productos/tiendas` devuelve las tiendas únicas con productos disponibles y stock.
Al seleccionar una tienda, `GET /api/productos/tienda/:nombre` devuelve sus productos
disponibles. La pantalla agrupa las filas dinámicamente por `Categoria` y muestra estados de
carga, vacío y error. Cada card pública contiene únicamente el espacio de imagen, el nombre
y el precio en bolívares.

Las imágenes de repuestos se importan desde
`Frontend/assets/Imagenes productos/` mediante `Frontend/src/utils/imagenesProductos.ts`.
El índice de recursos se genera con `import.meta.glob`; la comparación normaliza mayúsculas,
acentos, espacios y extensión, y contempla alias para diferencias de escritura entre la BD
y los archivos. La ruta original del recurso no se modifica. Si no existe coincidencia, el
contenedor de imagen permanece vacío.

La gestión del comerciante continúa usando `PaginaGestionRepuestos.tsx`,
`productosService.ts` y los endpoints privados con propiedad por `id_usuario`. Su formulario
usa combobox de repuestos/categorías y sus cards de “Mis repuestos” reutilizan el lenguaje
visual claro del catálogo, sin alterar el CRUD ni los permisos.

### Google en Mobile

El flujo móvil conserva el patrón `View -> ViewModel -> Model`:

```text
LoginButton -> GoogleAuthViewModel -> AuthViewModel -> AuthService -> POST /api/auth/google
```

`GoogleAuthViewModel` usa `expo-auth-session` y `expo-web-browser`; `AuthService` intercambia el `id_token` por el JWT del backend y `AuthViewModel` actualiza el usuario, token, carga y error. El Client ID se configura mediante `EXPO_PUBLIC_GOOGLE_CLIENT_ID`; no se guardan secretos en Mobile.

### Fondo de interfaces privadas

El fondo principal de las interfaces web de Cliente y Administrador es blanco. Los estilos de las cards y la franja verde decorativa se mantienen separados del fondo para conservar contraste y permitir futuras imágenes.

## Actualización vigente — Mobile, diciembre de 2026

Los cambios recientes se limitaron a `Mobile/`; no se modificó `Frontend/` ni fue necesario
modificar Backend o PostgreSQL.

`InicioScreen_usuario_vehiculo.tsx` consulta estaciones y talleres reales mediante
`EstacionesService` y `TalleresService`, solicita ubicación con `expo-location`, ordena por
distancia y elimina los arreglos mock de ubicaciones. Sus botones `Ver ruta` navegan al tab
correspondiente pasando `estacionId` o `tallerId`; las pantallas de mapa seleccionan y centran el
destino y reutilizan `UseRutaViewModel`/`RutasService` con `GET /api/rutas` y OSRM. La sección
`Planifica tu próximo viaje` fue eliminada.

Talleres también consume `GET /api/productos/tiendas/mapa`; el Backend agrupa tiendas por nombre
y coordenadas, evitando marcadores duplicados. Los marcadores de tiendas se diferencian de los
talleres y ambos destinos pueden usar rutas por calles.

Mobile añadió servicios para Repuestos y Asistencia Vial, imágenes locales normalizadas,
selectores modales para el CRUD de Comerciante y Auxiliar Vial, CRUD real de usuarios, proyección
de reservas y un cierre de sesión global. La normalización de roles acepta variantes singulares,
plurales, guiones y acentos de Auxiliar Vial, corrigiendo el navegador sin pantallas.

**Incidencias vigentes:** los gráficos de Grafana todavía no cargan correctamente en Mobile; la
descarga PNG del QR todavía no funciona de forma confirmada en Expo Go; y el inicio de sesión con
Google todavía no funciona en Mobile. Estas integraciones existen en el código, pero requieren
validación de red/permisos/configuración en un dispositivo real.

## Actualización visual — ondas Mobile y consistencia de interfaces (diciembre de 2026)

La decoración de ondas de las interfaces privadas de Mobile se centraliza en:

- `Mobile/src/View/components/FooterWave.tsx`: reproduce con `react-native-svg` las tres capas,
  curvas y degradados del recurso web `wave-footer.svg`. La misma pieza admite la onda inferior
  fija y una composición diagonal central de baja opacidad.
- `Mobile/src/View/components/PantallaPrivadaConOnda.tsx`: crea la jerarquía de capas de cada
  pantalla autenticada: fondo actual, ondas absolutas (`bottom: 0`, `pointerEvents="none"`) y
  contenido por encima (`zIndex: 1`).
- `Mobile/src/View/components/HeaderWave.tsx` y `EncabezadoPrivado.tsx`: mantienen la onda
  superior compartida. `RepuestosScreen.tsx` y `AsistenciaVialScreen.tsx` usan ahora el mismo
  encabezado que las demás pestañas.

La onda inferior ya no se monta como hermana global del `Tab.Navigator`, porque los fondos opacos
de los `ScrollView` la ocultaban o podían superponerla a la escena. Las pantallas privadas usan
ahora un fondo raíz y `ScrollView` transparente; las cards, mapas, textos y controles conservan
fondos opacos y quedan por delante de las ondas. El `Tab.Navigator` y el chatbot mantienen sus
capas e interacción.

La integración cubre las pantallas autenticadas de Cliente, Administrador, Comerciante y Auxiliar
Vial, incluidas las pantallas de gestión de repuestos/asistencia. El usuario Invitado y las
pantallas de autenticación no reciben estas ondas. No se modificaron Backend, PostgreSQL ni la
navegación funcional.

## Funciones agregadas: QR y proyeccion

### Reserva web con QR

El flujo de `pages/invitado/PaginaReservas.tsx` conserva la separacion `pagina -> service -> apiClient -> Backend`. El servicio guarda la reserva mediante `POST /api/reservas`; el controlador obtiene el `Codigo_Reserva` de PostgreSQL usando la fecha actual, nombres, apellidos y cedula. `components/CreacionQr.tsx` recibe ese codigo, usa `qrcode.toDataURL`, muestra el QR en la ventana de confirmacion y expone un enlace de descarga PNG.

### Proyeccion administrativa

La navegacion de administrador agrega la pantalla `pages/administrador/PaginaProyeccionReservas.tsx` y el componente `components/ProyeccionReservas.tsx`. El flujo es:

```text
PaginaProyeccionReservas -> ProyeccionReservas -> apiClient -> GET /api/reportes/proyeccion-reservas -> Reportes -> PostgreSQL Reservas
```

El backend construye una serie diaria de 30 dias, aplica regresion lineal, calcula el horizonte seleccionado (7 o 30 dias) y genera el PNG mediante `chartjs-node-canvas`. La pagina muestra el grafico, pendiente, total, promedio diario e interpretaciones separadas.

### Estilos privados

Los ajustes visuales se centralizan en `Frontend/src/styles/diseno-privado.css`. Se mantienen los componentes y funcionalidades existentes: fondo `#e1ffbd`, tarjetas claras con franja verde, iconos en contenedores blancos con borde negro y radio de 16px, textos exteriores negros/negrita y diseno responsive.

### Actualizacion vigente — diciembre de 2026

#### Mapa unificado de Talleres y Tiendas

La opcion del sidebar se presenta como **Talleres y Tiendas** para Cliente,
Comerciante y Auxiliar Vial. `EncabezadoPrivado` usa el mismo titulo y descripcion
coherentes con esa seccion.

`PaginaTalleres.tsx` conserva la carga de talleres mediante `useTalleres()` y agrega
una carga publica de tiendas mediante:

```text
PaginaTalleres -> productosService.obtenerTiendasMapa
               -> GET /api/productos/tiendas/mapa
               -> Productos/controlador.ts -> PostgreSQL
```

El endpoint agrupa por nombre de tienda, latitud y longitud, solo considera productos
disponibles con stock y devuelve la cantidad de ofertas disponibles. La pagina convierte
ambos recursos al contrato comun `LugarEnMapa` y los entrega al componente reutilizable
`MapaLugar`. Los talleres usan icono `Wrench` y color morado; las tiendas usan `Store` y
color naranja. La seleccion de cualquiera conserva el flujo de ruta en auto de
`useRutaCercana`; el destino muestra el tipo de establecimiento y sus datos disponibles.

#### Catalogos web e imagenes locales

`PaginaRepuestos` inicia con **Todas las tiendas**, carga las ofertas de todas las tiendas
al terminar de obtenerlas y permite volver al filtro individual sin peticiones duplicadas
por el estado inicial. Cuando se muestran todas, cada card indica `Tienda: ...`.

`PaginaEmergencias` mantiene su ruta por compatibilidad, pero presenta el catalogo de
**Asistencia Vial** desde `GET /api/asistencias-viales`, con filtro por empresa, precio en
Bs., telefono y enlace de WhatsApp. Las imagenes se resuelven desde
`Frontend/assets/Asistencia Vial/` mediante `imagenesAsistenciaVial.ts`, con normalizacion
de nombres y alias; si falta una coincidencia se conserva el placeholder.
