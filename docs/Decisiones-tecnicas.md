# Decisiones Tecnicas - Quantum / Voltus

## Enrutamiento movil con OSRM (diciembre de 2026)

Se decidio mantener `react-native-maps@1.20.1`, compatible con la base Expo SDK 54 del proyecto, y no incorporar SDKs de navegacion ni librerias adicionales. Mobile consulta `GET /api/rutas`; el Backend centraliza la peticion OSRM, valida coordenadas y devuelve la geometria convertida a `{ latitude, longitude }`.

`OSRM_URL` define el servidor principal y `OSRM_FALLBACK_URL` el respaldo OSRM. `UseRutaViewModel` cancela solicitudes obsoletas y limpia la ruta cuando cambia el destino. Para compatibilidad con React Native/Expo SDK 54 se usa `signal.aborted`; no se usa `AbortSignal.throwIfAborted()`.

### Decision visual privada (noviembre de 2026)

Se centraliza en `Frontend/src/styles/diseno-privado.css` el diseno de las interfaces de cliente y administrador: fondo `#e1ffbd`, superficies `#edf7f5`, texto negro en negrilla, franja verde decorativa, separadores, sombras y contenedores blancos con borde negro y radio de 16px para iconos. Los botones y datos de rutas usan borde negro redondeado y estados hover diferenciados. Los titulos privados se muestran en mayusculas y una sola linea horizontal. El sidebar conserva sus opciones y funcionalidades por rol.

Registro del **stack**, **herramientas** y **decisiones de diseno** tomadas en el proyecto, para mantener consistencia y no revertir sin motivo.

---

## Justificacion tecnologica

El proyecto se sostiene en decisiones de arquitectura que responden a problemas reales del sistema, no a la eleccion de tecnologias por moda. Cada punto es verificable en este documento y en `docs/Funcionalidades.md`.

1. **Centralizacion en una sola fuente de verdad.** Hoy el personal trabaja con Excel, papel y WhatsApp, con datos duplicados y sin seguimiento. El backend sobre **PostgreSQL `QuantumSystemDB`** centraliza vehiculos, colores, reservas, estaciones, talleres y usuarios en un modelo relacional normalizado (incluye las N:M `Vehiculos_Colores`, etc.). El valor no es "usar una BD" sino eliminar la duplicacion y el error manual por diseno.
2. **Cobertura multiplataforma con un solo desarrollo.** El publico es heterogeneo (invitado, cliente, administrador). **Expo SDK 54 / React Native** cubre iOS y Android desde una base unica en TypeScript y **Vite + React 19** cubre la web. La logica de negocio vive una sola vez en el backend **Express 5**; el frontend no la duplica. Menos costo de mantenimiento con recursos limitados.
3. **IA aplicada con RAG, no "IA de adorno".** Los datos de `Vehiculos`, `Servicios_Tecnicos` y `Estaciones_Carga` se convierten en **embeddings de 768 dimensiones** (`gemini-embedding-001`), se guardan en **`pgvector`** y ante una pregunta se busca por **similitud coseno (`<=>`) con umbral y `top_k`**; al modelo se le pasa el **texto de la fila encontrada como contexto**. Resultado: el asistente responde solo con informacion verificada (reduce alucinaciones por diseno) y se aprovecha **busqueda semantica dentro de PostgreSQL**. El proveedor esta **desacoplado por variable de entorno** (`GEMINI_CHAT_MODEL`): migrar de Gemini a DeepSeek es editar el `.env`, no reescribir la app (ver "Modelo de IA del chatbot").
4. **Privacidad y seguridad por diseno.** `Usuarios` y `Reservas` quedan **fuera de la vectorizacion** (allowlist explicita) y una **denylist por regex** (correo, cedula/telefono, contrasenas) aborta el envio a la IA. La autenticacion usa **JWT + bcrypt**. La seguridad no es una capa posterior: esta en el flujo de datos (ver "Plan de seguridad: dejar de enviar datos personales a Gemini").
5. **Geolocalizacion y movilidad, nucleo del dominio.** Un vehiculo electrico implica carga y asistencia. El sistema integra **mapas (Leaflet / react-native-maps)**, ubicacion real del usuario y **ruta por calles con OSRM** con manejo de errores explicito en web. Eso convierte el catalogo en una herramienta de uso diario.
6. **Escalabilidad y bajo costo.** El roadmap (`Supabase -> Render -> Vercel`) aprovecha que **PostgreSQL + pgvector es el mismo motor** en local y en la nube (migracion sin friccion) y la IA corre en **free tier ($0)**. El proyecto es tecnicamente ambicioso pero operable sin presupuesto de infraestructura.
7. **Coherencia de decisiones.** Se migro de MySQL a PostgreSQL por `pgvector`/Supabase; se descarto guardar imagenes en `bytea` (se usa storage + URL); se descarto el experimento `db_vectorial` por embeddings incompatibles y credenciales inseguras. Elegir tecnologia es tambien saber que descartar y por que.

> **Nota de estado**: conviene presentar el estado real del proyecto (pantallas aun en mock, RAG en implementacion, tareas del tablero M1-M10 / W1-W9 / C1-C6) y justificar el diseno aunque no todo este terminado.

---

## 1. Stack del proyecto

### Backend (`Backend/`)
| Aspecto | Eleccion |
|---------|----------|
| Runtime | Node.js + TypeScript (ts-node / nodemon) |
| Framework | Express 5 |
| Base de datos | PostgreSQL `QuantumSystemDB` (driver `pg`) — **activo**; `pgvector` + embeddings Gemini poblados |
| Autenticacion | JWT (`jsonwebtoken`, expira 8h) + `bcrypt` (salt 10) |
| Seguridad HTTP | `helmet`, `cors` con allowlist, `express-rate-limit` |
| Logging | `morgan` ('dev') |
| Variables de entorno | `dotenv` (via `.env`, cargado con `require('dotenv').config()`) |
| TypeScript | `strict: true`, `target ES2020`, `module Node16` |
| Script | `npm run dev` (nodemon --exec ts-node src/index.ts) |
| Puerto | 4000 (default) |

### App movil (`Mobile/`)
| Aspecto | Eleccion |
|---------|----------|
| Framework | **Expo SDK 54** |
| React / React Native | React 19.1 / React Native 0.81.5 |
| Navegacion | `@react-navigation/native` + `bottom-tabs` |
| Iconos | `@expo/vector-icons` (MaterialCommunityIcons) |
| HTTP | `axios` |
| Mapas | `react-native-maps` |
| Ubicacion | `expo-location` |
| Estilos | `StyleSheet.create` por pantalla en `src/styles/*.styles.ts`. **NativeWind v4 instalado pero inactivo** |
| Fuentes | Poppins (`@expo-google-fonts/poppins`) |
| Scripts | `npm start` (tunnel), `start:lan`, `start:tunnel`, `start:localhost`, `android`, `android:build`, `ios`, `web`, `prebuild`, `lint` (eslint+prettier), `format` |

### Frontend web (`Frontend/`)
| Aspecto | Eleccion |
|---------|----------|
| Build tool | Vite |
| React | React 19 |
| Iconos | `lucide-react` |
| HTTP | `fetch` nativo (ApiClient) |
| Estilos | CSS en `src/styles/` (variables.css, base, componentes, paginas) |
| Scripts | `npm run dev|build|lint|preview` |
| Proxy (dev) | Vite proxy `/api` → `http://localhost:4000` |

---

## 2. Convenciones de codigo

- **Idioma**: nombres de archivos, funciones, variables y comentarios en **espanol**.
- **Backend**:
  - `camelCase` para funciones; `PascalCase` para interfaces.
  - `TABLA` y `CAMPO_ID` como constantes en MAYUSCULAS por modulo.
  - Handlers `async try/catch` → `next(error)`.
  - Factory de controlador: `export default function (dbInyectada?)`.
  - Respuestas siempre con `red/respuestas` (success/error).
- **Frontend (movil)**:
  - Pantallas con hooks funcionales (excepto `ReservasScreen` que es class component).
  - Estilos separados en `src/styles/<Pantalla>.styles.ts` con `StyleSheet.create`.
  - Constantes de color exportadas desde el styles.
- **Formato**: Prettier (`singleQuote`, `printWidth 100`) + ESLint (`config-expo`).

---

## 3. Paleta de colores compartida

Constantes de color repetidas en los `*.styles.ts` (movil) y `variables.css` (web):

| Constante | Valor | Uso |
|-----------|-------|-----|
| `GREEN` | `#2fb676` | Verde Quantum (accion principal) |
| `BLUE` | `#4D9FFF` | Azul electrico (secundario/accent) |
| `BG` / fondo | `#0A0F1E` (movil) | Fondo oscuro |
| `TEXT_DARK` / `TEXT_MID` / `SUBTLE` | variaciones | Textos |
| `WHITE` / `OFF_WHITE` | blancos | Fondo de tarjetas |
| `ORANGE` / `RED` | naranja/rojo | Alertas, niveles bajos, SOS |

Ojo: cada `styles.ts` define sus propias constantes (no hay un archivo central unico de tokens todavia).

---

## 4. Decisiones de arquitectura implementadas (NO revertir sin motivo)

1. **CRUD generico por modulo con inyeccion de DB** (backend). Duplicar la carpeta de un modulo = nuevo modulo CRUD.
2. **Sobre de respuesta JSON uniforme**: `{ error, status, body }`.
3. **Autenticacion JWT** (expira en 8h, `JWT_SECRET` obligatorio en produccion, `JET_SECRET` como legado) + **bcrypt salt 10** con rehash al iniciar sesion. Rutas publicas solo para catalogo/log in/registro/reservas POST/chatbot; el resto exige rol admin.
4. **Auth context con flags derivados de rol** (`esInvitado/esCliente/esAdministrador`) para navegacion por tabs.
5. **Estilos por pantalla** en `*.styles.ts` con paleta compartida; NativeWind instalado pero **inactivo** (`global.css` comentado en movil).
6. **Frontend-web separado** (Vite) como app independiente, con **arquitectura basada en componentes** (components/pages/hooks/services/utils/types/routes), hooks que envuelven a los services; **sin fallback a mocks** desde sept 2026 (devuelven `[]` si la API falla o trae lista vacia). El **fondo de pagina se aclara por rol** (`componentes.css`: gradientes claros verde/azul/gris-azul para invitado/cliente/admin) con textos de pagina adaptados (`--texto-pagina` / `--texto-pagina-suave`), mientras la cabecera y las tarjetas mantienen el tema oscuro. **Sept 2026**: el rol invitado se re-estilizo (fondo gris medio en vez de blanco, navbar mas oscuro, textos/iconos clave en negro, footer negro con letras blancas, banners negros a ancho completo pegados a navbar/footer, catalogo destacado sobre franja gris) sin cambiar logica.
7. **Deteccion automatica de IP** en el movil (`Config/api.ts`): usa `EXPO_PUBLIC_API_URL` si esta definida; si no, en desarrollo usa `Constants.expoConfig?.hostUri` y cae a `http://localhost:4000/api`. En produccion exige `https://`. En web, `react-native-maps` se sustituye por un **stub** (`src/stubs/react-native-maps.web.tsx`) via alias en `metro.config.js`.
8. **Backend con PostgreSQL**: el backend **ya corre con el driver `pg`** contra `QuantumSystemDB` local. La capa `src/DB/pg.ts` preserva la interfaz de la anterior `mysql.ts` (misma inyeccion de DB), usando identificadores entre comillas dobles (`"Vehiculos"`), parametros `$n` (`??` = identificador, `?` = valor en queries en crudo) y upsert con `ON CONFLICT DO NOTHING`.
9. **Chatbot visual en web**: el componentes `components/Chatbot.tsx` replica al del movil (FAB flotante + panel "Asistente Quantum") y se monta **una sola vez** en `AppNavigator.tsx`, visible en todas las paginas y roles. Es **solo la capa visual** (sin respuestas ni API); el flujo RAG con Gemini sigue pendiente (roadmap paso 7).
10. **Mapas web (actualizado nov 2026)**: Leaflet en `MapaLugar`, ubicacion real con `useUbicacion` y flujo paginas -> `useRutaCercana` -> `rutasService` -> OSRM publico. Table compara tiempos hacia los destinos filtrados y descarta los inaccesibles; Route obtiene la geometria en auto. No garantiza minima distancia en km. Hay seleccion manual, retorno al mas cercano y errores explicitos sin recta de respaldo. Se cancelan solicitudes obsoletas, se espera 400 ms al cambiar filtros y se espacian consultas al menos 1,1 s por sesion (no es un limite global entre usuarios). `VITE_OSRM_URL` configura el servidor para produccion. Mobile queda pendiente.
11. **Registro web NO auto-loguea (oct 2026)**: `AuthProvider.registrar()` crea la cuenta (`POST /auth/registro`, rol Cliente) pero **descarta** el `{token, usuario}` que devuelve la API: no guarda sesion. `LoginModal.tsx` muestra una pantalla de **"Registro exitoso"** (verde del sistema, botones "Ir a iniciar sesion" / "Cerrar") y el usuario entra manualmente con la cuenta recien creada. La API sigue devolviendo token (los controladores no cambian); el cambio es solo de comportamiento en el frontend.
12. **Autenticacion web con Google**: `LoginModal.tsx` usa Google Identity Services para obtener un ID token y lo envia a `POST /auth/google`. El backend valida firma, audiencia y correo verificado con `google-auth-library`, busca el correo existente o crea un usuario Cliente y emite la cookie JWT normal. `VITE_GOOGLE_CLIENT_ID` es publico y solo vive en `Frontend/.env`; `GOOGLE_CLIENT_ID` y cualquier secreto permanecen en `Backend/.env`.

### Configuracion y diagnostico de autenticacion web

- Frontend: `Frontend/.env.development` necesita `VITE_GOOGLE_CLIENT_ID`. Como las variables `VITE_*` se incorporan al iniciar Vite, hay que reiniciar `npm run dev` después de modificarlas.
- Backend: `Backend/.env` necesita `GOOGLE_CLIENT_ID` y las credenciales reales de PostgreSQL (`PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`). El secreto de Google nunca se coloca en el frontend.
- El error `client password must be a string` indica que `PGPASSWORD` no estaba definido como texto. El error PostgreSQL `28P01` indica que la contraseña suministrada no coincide con la del usuario configurado; ambos impiden login normal y Google porque los dos flujos consultan la misma base.
- El backend no puede recuperar una contraseña de PostgreSQL desde Git: los `.env` locales están fuera del repositorio. Si se reemplaza accidentalmente un `.env`, debe restaurarse manualmente sin publicar la contraseña.
12. **Colores disponibles para el chatbot (nov 2026)**: el chatbot no respondia "que colores tiene cada modelo" porque el RAG **solo lee las columnas de la allowlist de `Vehiculos`** y los colores vivian en la tabla N:M `Vehiculos_Colores` (fuera del `embedding`). Se agrego la columna **derivada** `Vehiculos."Colores_Disponibles"` (TEXT) —todos los colores del modelo desde la N:M, con fallback al color principal—, mantenida por un **trigger** (`fn_vehiculos_colores_disponibles` + `trg_vc_colores` y `trg_vehiculo_color_principal`). Se sumo la columna a `COLUMNAS_POR_TABLA.Vehiculos` (`Backend/src/embeddings/index.ts`) y a las etiquetas del RAG (`Backend/src/rag/index.ts`), y se re-vectorizaron los 6 vehiculos. **El trigger no re-vectoriza**: si cambian los colores por `/api/vehiculos-colores` hay que poner el `embedding` de ese vehiculo en `NULL` y correr `Backend/scripts/vectorizar_datos.ts`. Detalle en `docs/base-datos.md` ("Colores disponibles en `Vehiculos`").
13. **Reservas: código, expiración y vencimiento automático (nov 2026)**: en `Reservas` se agregaron `Codigo_Reserva` (VARCHAR(6), UNIQUE, generado en BD A-Z/0-9 sin repetirse) y `Fecha_expiracion` (DATE, +7 días desde `Fecha_Reserva`), autocompletados por `fn_reservas_autocompletar`/`trg_reservas_autocompletar` (BEFORE INSERT). `fn_reservas_estado_vencido`/`trg_reservas_estado_vencido` fuerza `Estado='Vencido'` en INSERT/UPDATE si ya expiró (salvo `Cancelada`/`Completada`). Como `pg_cron` no está disponible en PostgreSQL 17 Windows local, la función `vencer_reservas()` se ejecuta **al iniciar el backend** (`Backend/src/index.ts`) para marcar expiradas por paso del tiempo; en la nube se puede programar con `pg_cron` (Supabase). Detalle y SQL en `docs/base-datos.md`.
14. **Multimedia y cards del inicio invitado (nov 2026)**: `MULTIMEDIA.videoCarga` apunta a `carga electrica2.mp4` y se agregó `MULTIMEDIA.videoExperiencia` con `video dentro del auto2.mp4` (loop/muted/autoplay vía `MedioVisual`, sin control visible). El bloque "Imagina el camino que viene" es full-bleed (`width:100vw; margin-left:calc(50% - 50vw)`). Las 3 cards del catálogo usan `Equte volante.png`, `Pantalla nexus plus.png` y `E4 Montanero botones.png` con textos de confort/pantalla, y llevan borde de 2px `rgba(0,0,0,0.65)` con radio de 24px. Fuentes: `Frontend/src/pages/invitado/PaginaInicio.tsx`, `Frontend/src/config/multimedia.ts` y `Frontend/src/styles/paginas.css`.
15. **Resumen de estaciones del cliente (nov 2026)**: las 3 tarjetas estadísticas de `PaginaEstaciones.tsx` ("Estaciones cerca", "Puntos libres", "Operativas") se alinearon visualmente con las tarjetas de estación: relleno `#9DB69D`, borde `1px solid #fff`, radio 12px, padding 24px, gap 16px y texto/iconos oscuros. Reglas en `Frontend/src/styles/diseno-privado.css`; se respeta el diseño ya aplicado a tarjetas como "Subestación de Villa Tunari (Cruce San Mateo)".

16. **Rol Comerciante y tabla Productos (diciembre 2026)**: se añadió el rol `Comerciante` a `Roles` y se creó la tabla `Productos` en PostgreSQL con `Nombre_Tienda`, `Nombre_Producto`, `Categoria` (limitada a tres valores), `Precio_Producto_(BS)`, `Stock`, `Disponible`, `Latitud`, `Longitud`, `id_usuario` y `embedding vector(768)`. El trigger `trg_actualizar_disponibilidad_producto` fuerza `Disponible = FALSE` cuando `Stock = 0`. El módulo CRUD web y sus endpoints validan el rol y filtran por propietario; el chatbot ya incluye productos disponibles y su categoría en el RAG. Las coordenadas se consultarán como datos estructurados; no se usarán embeddings para localizar una tienda con precisión. La vista de mapa de tiendas queda como mejora posterior.
17. **Catálogo dinámico e imágenes locales de repuestos (diciembre 2026)**: la sección `Repuestos` de Cliente y Comerciante consulta tiendas y productos disponibles mediante `GET /api/productos/tiendas` y `GET /api/productos/tienda/:nombre`. La API filtra `Disponible = TRUE` y `Stock > 0`; el frontend agrupa por `Categoria` y no mantiene datos de catálogo hardcodeados. Las imágenes se sirven como assets del frontend desde `Frontend/assets/Imagenes productos/` y se asocian por nombre/categoría con normalización de acentos, mayúsculas, espacios y extensión en `utils/imagenesProductos.ts`. No se añade una columna de imagen a `Productos`, no se modifican los archivos originales y una ausencia de imagen conserva el placeholder.

---

## 5. Gotchas / errores conocidos (importante para la IA)

1. **`config.ts` lee `JWT_SECRET`** (con `JET_SECRET` como legado). En desarrollo, si falta, genera un secreto aleatorio temporal; en produccion **lanza error**. El `.env.example` ya no trae un placeholder inseguro.
2. **`.env` del backend** no esta versionado. Defaults de `config.ts`: puerto HTTP 4000, host `localhost`, user `postgres`, password `''`, db `QuantumSystemDB`, puerto PG `5432`.
3. **`Mobile/cesconfig.jsonc`**: archivo de debug de NativeWind, ignorable/eliminable.
4. **`tsconfigPaths` (alias `@/*`)** habilitado en Expo, pero las pantallas importan por **ruta relativa**.
5. **`Modulo Clientes`** apunta a la tabla **`Roles`** (nombre heredado del modulo; es el CRUD de roles). No lo consume el frontend.
6. **`POST /api/auth/registro` existe (oct 2026)** y crea el usuario siempre con rol Cliente. El **movil** envia `nombre_usuario` desde el formulario (M6 cerrado). El **web** lo consume bien y **no auto-loguea** (decision 11).
7. **Token JWT**: el **web** lo recibe como cookie httpOnly `quantum_token` y lo envia automaticamente con `credentials: 'include'`; JS solo guarda el usuario en `localStorage`. `GET /auth/sesion` revalida al montar. El **movil** guarda el token en memoria (`Mobile/src/Config/token.ts`) y lo envia con `Authorization: Bearer` via `Mobile/src/Config/http.ts`.
8. **`Roles.Nombre` se compara como string** en el movil (`rol === 'cliente'` / `'administrador'` en minuscula); depende del dato en la BD.
   El rol `Comerciante` ya existe en la tabla `Roles` y en la web tiene flag de navegación, acceso a las pestañas de Cliente y middleware propio para Productos. Mobile no expone todavía una navegación específica para este rol.
9. **Vehiculos**: los `console.log` de debug (headers/body/id) se eliminaron; no volver a loguear credenciales ni headers.
10. **Login 401 (corregido sept 2026)**: credenciales invalidas responden **401** con `{error:true, status:401, body:"Correo o contraseña incorrectos"}`. Antes devolvian 500 porque el controlador lanzaba `new Error` sin `statusCode`; ahora usa `error(msg, 401)` de `middleware/errors.ts`.
11. **Sin fallback a mocks (web, sept 2026)**: los services devuelven `[]` si la API falla o trae lista vacia (la UI no inventa datos). Los antiguos `Frontend/src/services/mocks/*` se eliminaron.
12. **Suspender usuarios (web)**: la tabla `Usuarios` no tiene campo de estado; el toggle "suspender/reactivar" se quito del admin para no simular datos.
13. **`dotenv` esta en `dependencies`** (corregido oct 2026); en Render debe instalarse con `npm ci`, no `--omit=dev`.
14. **`CORS_ORIGINS` es obligatorio en produccion**; en desarrollo se permiten `localhost:5173`, `4173`, `8081` y `19006`. El backend usa `helmet` (CSP desactivada), `cookie-parser` y rate limit compartido en la tabla `Rate_Limits` (300/15 min general, **6 intentos fallidos/15 min en login** con reset al iniciar sesion correctamente, 20/15 min en registro, 30/min chatbot). Login y registro usan claves prefijadas distintas para no compartir contador. `TRUST_PROXY` es configurable (vacio = `false` en dev y `1` en prod).
15. **`Usuarios.correo` tiene indice unico** (`Usuarios_correo_unique`); se crea automaticamente al arrancar el backend y tambien esta en `Backend/scripts/seguridad_usuario_correo.sql`. El registro responde `409` generico y hace el hash antes de chequear duplicados para igualar tiempos.
16. **Mutaciones solo admin**: `Usuarios`, `Clientes`, escritura del catalogo y `GET|PUT|DELETE /reservas`. El rol se consulta en la BD en cada request admin (no se confia solo en el claim del token). El movil ya envia token via interceptor.
17. **Embeddings sin fallback**: si falta `API_KEY_GOOGLE_AI_STUDIO`, `vectorizar()` devuelve `null` con warning y el script `vectorizar_datos.ts` falla con mensaje claro. No hay feature hashing.
18. **Dependencias**: `nodemon` actualizado y `image-size` forzado a `^2.0.3` en Mobile. Quedan 11 moderadas del toolchain de Expo 54; corregirlas exige subir a SDK 58 (cambio grande, no hecho).
19. **Orden de CSS en el web**: `main.tsx` importa `paginas.css` **antes** que `diseno.css`. Una regla de una sola clase en `paginas.css` puede ser sobrescrita por `diseno.css`; por eso el video full-bleed usa `.editorial__seccion.editorial__seccion--video` (especificidad doble) en vez de `!important`.
20. **Prueba de Mobile con Expo Go (noviembre 2026)**: el proyecto permanece en **Expo SDK 54**; no se debe intentar abrirlo con Expo Go SDK 58. En Android se instala la version SDK 54 desde [expo.dev/go](https://expo.dev/go), se inicia con `npx expo start --go --lan` y se escanea el QR. Para redes que bloquean LAN se puede usar `npx expo start --go --tunnel`.
21. **Configuracion local de Mobile**: `Mobile/.env` contiene `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_GOOGLE_CLIENT_ID`; `.env` esta ignorado por Git. Si falta el Client ID, `expo-auth-session` falla al montar `GoogleAuthViewModel` con `Client Id property androidClientId must be defined`. Despues de crear o cambiar `.env`, hay que reiniciar Metro.
22. **Development build de Mobile**: `expo-web-browser` y `expo-auth-session` son dependencias nativas. Si se usa un development build, despues de agregarlas hay que ejecutar `npm run android:build`; limpiar la cache de Metro no actualiza el APK instalado.

---

## 6. Plan de despliegue / hoja de ruta (Roadmap)

Plan acordado para publicar el proyecto en la nube. Estado al **septiembre 2026**: los pasos 1, 2 y 3 estan **completados en local**; los demas estan pendientes.

1. **Migrar la base de datos de MySQL a PostgreSQL de manera local** — ✅ **HECHO**.
   - No se uso pgloader; se creo el esquema y se cargaron los datos en la base `QuantumSystemDB` (PostgreSQL 17) con un script SQL de una sola ejecucion (ya eliminado).
   - Quedo en el mismo motor (Postgres) que Supabase, la subida posterior no tiene fricción (mismos tipos, extensiones y esquema).
   - **Las relaciones son las mismas que tenia la base MySQL antigua**: la migracion preservo todas las FKs sin cambios (solo se ampliaron anchos de columnas y se agregaron los `embedding`). Verificado contra la base real.
   - Detalle de tipos, tablas y estado migrado: ver `docs/base-datos.md`.
2. **Configurar los campos vectoriales (`pgvector`) localmente** — ✅ **HECHO** (parcial: solo las tablas de la app).
   - `CREATE EXTENSION vector;` (extension `pgvector` ya instalada a nivel de sistema en PostgreSQL 17 Windows; el instalador de una sola ejecucion se elimino tras reproducirla).
   - Columnas `"embedding" vector(768)` inicialmente en 5 tablas; **hoy solo quedan en `Vehiculos`, `Servicios_Tecnicos` y `Estaciones_Carga`** (ver decision 9 de seguridad).
   - **Embeddings generados con Gemini** (`gemini-embedding-001`, dimension 768) y poblados via `Backend/scripts/vectorizar_datos.ts` (lee la clave `API_KEY_GOOGLE_AI_STUDIO` de `Backend/.env`; si falta, falla con mensaje claro, sin fallback local).
   - Pendiente (cuando corresponda): documentos de la empresa (PDFs) e imagenes (catalogo) en tablas/columnas adicionales. Ver la subseccion **"Mejoras propuestas (pendiente de decidir)"** mas abajo.
3. **Adaptar el backend a PostgreSQL local** — ✅ **HECHO** (septiembre 2026).
   - Nueva capa `Backend/src/DB/pg.ts` con la **misma interfaz** que tenia `mysql.ts` (se elimino) y mismos modulos/rutas (arquitectura intacta).
   - `config.ts` expone `config.pg` (`PGHOST/PGUSER/PGPASSWORD/PGDATABASE/PGPORT`) y el `.env` apunta a `QuantumSystemDB` (puerto 5432).
   - SQL en crudo ajustado a sintaxis Postgres (identificadores mixtos entre comillas dobles, parametros `$n`).
   - Detalle completo de los cambios: `docs/base-datos.md` (seccion "Migracion del backend a PostgreSQL").
4. **Subir la base de datos a Supabase (plan Free)** — pendiente.
   - Opcion A (recomendada): **Dashboard → Database → Import from other databases** (soporta Postgres/MySQL).
   - Opcion B: `pg_dump` del Postgres local y `pg_restore` en la base de Supabase (mismo motor, cero incompatibilidades).
5. **Conectar el backend a Supabase** con sus credenciales (ya usa driver `pg`; solo cambiar el `.env`/`config.ts`) y **subirlo a Render** — pendiente.
6. **Adaptar el frontend** para consumir las APIs del backend publicado en Render y **subirlo a Vercel**.
7. **Chatbot con IA**: usar **Google Gemini API** (free tier, $0) para el RAG/chat, pero **dejarlo desacoplado** para poder cambiarlo a un proveedor mas potente/de paga (p. ej. OpenAI, Claude) sin rehacer la app cuando se requiera. El flujo ya tiene la base: datos vectorizados en Postgres local → backend busca por similitud (`<=>`) → contexto a Gemini → respuesta al frontend. Aclaracion del flujo RAG: la columna `embedding` guarda **un vector por fila** (representacion semantica de sus demas columnas) y sirve de **clave de busqueda**; al recibir una pregunta, el backend la vectoriza, busca la(s) fila(s) mas parecida(s) con `<=>` y le pasa a la IA el **texto de esa fila** como contexto (nunca el vector, que solo es la llave de busqueda). **Estado actual**: la **capa visual** del chatbot ya existe en el movil (`Mobile/src/View/components/Chatbot.tsx`) y en el web (`Frontend/src/components/Chatbot.tsx`); falta implementar el backend/IA (el RAG sigue pendiente).

   **Modelo de generacion decidido (sept 2026):** `gemini-2.5-flash-lite` en **free tier** ($0, ~15 RPM / ~1.000 RPD), con paso previsto a `deepseek-flash` de pago cuando se agote el limite diario. Ver la seccion **"Modelo de IA del chatbot: decision y plan de migracion"** mas abajo para el detalle de precios, motivos y como se ejecuta el cambio.
8. **Mejorar el CSS del frontend web y de la app movil** — pendiente (tarea explicita de UI, usar la skill `ui-web-mobile`).
9. **Poner al dia las funcionalidades que aun no funcionan** (mocks pendientes en el movil, pantallas sin backend, registro roto, spinners, etc.) — pendiente. **Lista completa y detallada en `docs/Funcionalidades.md`, seccion 6 "Pendientes funcionales (tablero de kanban)"**, organizada por plataforma (M1-M10 movil, W1-W9 web, C1-C6 comunes).

> **Trabajo previsto para los proximos dias:** pasos **8 y 9** de este roadmap + la lista de la seccion 6 de `docs/Funcionalidades.md` (el tablero de kanban del proyecto).

Evolucion de la arquitectura:

```
HOY:       PostgreSQL + pgvector (local) + embeddings Gemini
           Backend con driver pg (capa src/DB/pg.ts) → QuantumSystemDB local
FUTURO:    Supabase (Postgres+pgvector+Storage) → Backend en Render → Vercel (web) + Mobile
             ↑ Gemini (free tier) orquesta RAG desde el backend
```

Notas:
- Los pasos 1 a 3 quedaron registrados en `docs/base-datos.md` (esquema, datos, como reproducir la vectorizacion y resumen de la migracion del backend).
- Desarrollar localmente en Postgres+pgvector (sin depender de red) y **subir a Supabase solo cuando esté listo**.
- Las credenciales (Supabase, Render, Vercel, Gemini) **solo van en variables de entorno**, nunca en el repo (`API_KEY_GOOGLE_AI_STUDIO` y `PGPASSWORD` van por `.env`/entorno).
- El backend ya corre en Postgres; si en el futuro no se usara Supabase, alternativas como Neon / Fly.io / Railway (ambas Postgres) serian mas simples que volver a MySQL (descartado).

### Modelo de IA del chatbot: decision y plan de migracion

> **Estado: DECIDIDO (sept 2026).** Modelo inicial `gemini-2.5-flash-lite` (free tier). Destino de pago: `deepseek-flash`.

#### Decision

| Fase | Modelo | Proveedor | Coste | Limite |
|------|--------|-----------|-------|--------|
| **Inicial (actual)** | `gemini-2.5-flash-lite` | Google Gemini API | **$0** | ~15 RPM / **~1.000 RPD** |
| **Cuando se agote el RPD** | `deepseek-flash` | DeepSeek API | ~$0.0004/pregunta | Sin tope diario (solo concurrencia) |

**Por que flash-lite y no flash:** da ~1.000 requests/dia en vez de ~250, o sea 4x margen, asi que la etapa de desarrollo y demostracion del proyecto de grado ocurre completa en el free tier. Nota: desde abril 2026 los modelos **Pro-salieron del free tier** y son de pago, asi que la eleccion esta forzada a la familia **Flash**.

**Por que DeepSeek como destino de pago y no Gemini paid:** el output es lo que domina el coste en un chatbot (respuestas largas) y ahi DeepSeek es ~4x mas barato. A escala del proyecto la diferencia real es de **~$1.60/mes (Gemini paid) vs ~$1.70-3.10/mes (DeepSeek)**: no decide la eleccion, pero no cuesta nada elegir el mas barato.

**Diferencia que si importa (privacidad):** Gemini free tier **si usa** el contenido enviado para mejorar sus productos; DeepSeek declara **no guardar** los datos de las llamadas por defecto (verificar en `api-docs.deepseek.com` antes de apoyar la decision de privacidad en esa garantia, la fuente consultada fue de terceros). Esa es la razon de peso para migrar cuando se pase a pago.

#### Estructura del codigo (a implementar cuando se construya el chatbot)

El cambio de proveedor debe ser **una variable de entorno**, no un cambio de codigo. Interfaz propuesta:

```
generarRespuesta(prompt, contexto) -> string
```

con dos implementaciones intercambiables (`GeminiChat`, `DeepSeekChat`) elegidas por `GEMINI_CHAT_MODEL` / `CHAT_PROVEEDOR` del `.env`. Reglas que hacen posible la migracion:

1. **Nombre del modelo siempre en `.env`**, nunca hardcodeado, aunque hoy haya un solo proveedor.
2. **Streaming desde el dia 1.** Al migrar a un modelo de pago la latencia sube; si ya se transmite, el usuario no lo nota. Anadirlo despues obliga a tocar la UI del chatbot.
3. **Context caching activo** (system prompt fijo). DeepSeek cobra ~3% del precio de entrada por cache hit, y sirve en ambos proveedores: es el mayor ahorro disponible sin cambiar de modelo.

Si en cambio el `fetch` queda embebido en el controlador, cada cambio de proveedor es una modificacion que puede romper el chatbot entero.

#### Estimacion de coste (proyecto de grado: 200 usuarios x 20 preguntas = 4.000 preguntas/mes)

Tokens por pregunta con las 25 filas actuales: ~2.000 de entrada (300 system + ~1.700 contexto RAG + 30 pregunta) y ~500 de salida.

| Escenario | Gemini flash-lite | DeepSeek flash |
|-----------|------------------|----------------|
| Free tier / credito inicial | **$0** | $0 (5M tokens de regalo ≈ 6.500 preguntas) |
| 1 mes pagando | ~$1.60 | ~$1.70 (con cache) a ~$3.10 (sin cache) |
| 6 meses pagando | ~$9.60 | ~$10 (con cache) a ~$18.50 |
| 100.000 preguntas | ~$40 | ~$42 (con cache) a ~$77 |

Precios de referencia (verificados sept 2026): Gemini `2.5-flash-lite` paid $0.18/1M in, $0.72/1M out. DeepSeek `deepseek-flash` $0.22/1M in, $0.66/1M out **off-peak**; el doble en hora pico (01:00-04:00 y 06:00-10:00 UTC).

#### Aviso importante sobre los free tier

- **Gemini free tier no se puede convertir en factura.** Ese es su limite de gasto real: sin cuenta de facturacion no hay cobro posible. En cuanto se anade tarjeta se entra en Tier 1 y desaparecen los topes (queda un freno de ~$10/10 min, que es throttle, no tope).
- **DeepSeek exige funded account desde el dia 1** para seguir mas alla de los 5M tokens de regalo. Es decir, al migrar se pierde el techo de gasto gratis. A esta escala es irrelevante, pero conviene saberlo: **no anadir tarjeta de pago hasta que el free tier de Gemini devuelva un 429 real**, y si se anade, configurar alerta de presupuesto en la consola.

### Vectorizacion: metodo actual vs metodo de la carpeta `db_vectorial`

> **Estado: el metodo actual (Gemini) es el que se usa. `db_vectorial` es un experimento separado, NO parte de la app.** Se documenta aqui para dejar constancia de la comparacion y de por que se descarto como sustituto.

#### Que hace cada metodo

| Eje | **Metodo actual (Backend + Gemini)** | **`db_vectorial/` (Python + Ollama + CLIP)** |
|------|------------------------------------|-------------------------------------------|
| Base de datos | `QuantumSystemDB` (la de la app) | **`dbbrand`** (otra BD, usuario `b`) |
| Motor texto | Gemini `gemini-embedding-001` | Ollama local `mxbai-embed-large` |
| Motor imagen | No soportado | CLIP `openai/clip-vit-base-patch32` |
| Dimensiones | 768 | 1024 (texto) / 512 (imagen) |
| Donde corre | Proceso Express, automatico en cada POST/PUT | Scripts Python manuales, fuera del backend |
| Origen | Filas reales de las tablas | `datos.csv` (3 filas) + 10 JPG locales |
| Cuando vectoriza | Automatico (write-through) y batch de respaldo | Solo batch manual |
| Busqueda | **Ninguna implementada** (el `<=>` solo esta documentado) | Implementada: `<=>` y `<->`, umbral `< 0.30`, top-3 |
| Idempotencia | `WHERE "embedding" IS NULL` + retardo 120 ms | `embedding_imagen IS NULL` + commit parcial cada 4 |
| Credenciales | `.env` via `dotenv` | **Hardcodeadas en los 4 scripts** |
| Repositorio | Monorepo `main` | **Repo git separado**, no trackeado en el monorepo |

#### Como vectoriza la carpeta `db_vectorial`

- **Texto** (`indexa_texto.py`): lee `datos.csv`, vectoriza **solo** la columna `descripcion` (linea 110) y la guarda en `marcas_embeddings.embedding vector(1024)`. La llamada es `POST http://127.0.0.1:11434/api/embed` (linea 12) al modelo `mxbai-embed-large:latest` → **1024 dims**.
- **Imagenes** (`indexa_imagenes.py`): CLIP con `transformers` + `torch` (lineas 38-39). Carga la imagen desde URL http(s) o ruta local, aplica `get_image_features` con normalizacion L2 → **512 dims**, y la guarda en `marcas_embeddings.embedding_imagen` con un `UPDATE` incremental (`WHERE embedding_imagen IS NULL`).
- **Busqueda** (`buscar_texto.py`, `buscar_imagen.py`): el vector se pasa como string `"[a,b,c]"` con cast `%s::vector`; `buscar_texto.py` usa `<=>` (coseno) y `<->` (L2) con `LIMIT 1`; `buscar_imagen.py` usa `<=>` con umbral de distancia `< 0.30` y `top_k=3`.
- Ambos vectores viven en **espacios distintos y nunca se comparan entre si** (1024 vs 512).

#### Comparacion en produccion

**Seguridad**

| | Metodo actual | `db_vectorial` |
|---|---|---|
| Egresion de datos | **Si**, a Google | **Ninguna** (todo local) |
| PII enviada | Si (ver plan de seguridad mas abajo) | Ninguna, pero tampoco toca datos de la empresa |
| API keys | 1, en `.env` | 0, pero **password en el codigo** |
| Clave en query string | No (header `x-goog-api-key`) | No aplica |
| Superficie de ataque | Fallback silencioso que escribe vectores inservibles | **SSRF** (descarga URLs sin validar host), `torch`, Ollama sin auth en `:11434` |
| Datos usados para entrenar | **Si** en free tier | No aplica |

El metodo nuevo gana en privacidad y pierde en higiene de secretos y superficie de ataque. Ademas, su privacidad es en parte casualidad: protege los datos de la empresa **porque nunca los toca** (apunta a `dbbrand` con un CSV de marcas publicas). Si se conectara a `QuantumSystemDB` manteniendo Ollama/CLIP locales, la privacidad se mantiene.

**Proceso**

- El metodo actual vectoriza **automaticamente en cada POST/PUT** (5 controladores), asi que la columna nunca queda desactualizada; el batch `vectorizar_datos.ts` solo rescata filas con `embedding IS NULL`.
- `db_vectorial` es **batch manual**: requiere Ollama instalado, ejecucion manual, y procesa imagen por imagen (su `BATCH_SIZE` solo controla la frecuencia de commit, no el lote real).
- El metodo actual tiene **desventajas propias**: logica duplicada entre `src/embeddings/index.ts` y `scripts/vectorizar_datos.ts` (por diseno), y **ningun indice HNSW** sobre `embedding` ni `embedding_imagen`, o sea seq scan en cada busqueda.
- `db_vectorial` tiene la ventaja de **implementar la busqueda** con umbral y `top_k`, que es justo lo que el metodo actual necesita para el RAG (el `LIMIT 1` sin umbral de `docs/base-datos.md:205` es un riesgo de alucinacion).

**Problemas de coherencia de `db_vectorial`:** `tabla.sql` crea la tabla `imagenes` e indexa `brand.marcas_embeddings`, pero los scripts usan `marcas_embeddings` **sin esquema** (objetos distintos); el unico indice HNSW del proyecto apunta a una tabla que nadie consulta; `buscar_texto.py:189` llama a `umain()` dejando muerto `main()`, asi que la comparacion coseno vs L2 nunca se ejecuta; y las credenciales (`user: b`, `password: a`) estan committed en su propio repo.

#### Decision

**Se mantiene el metodo actual (Gemini).** Motivos:

1. Los 25 vectores ya estan poblados y las 5 tablas de la app son la unica fuente de datos del chatbot.
2. Los modelos son **incomparables entre si**: Gemini 768, Ollama 1024, CLIP 512. Cambiar de embedder obliga a re-vectorizar todo y a alterar el tipo de la columna.
3. El metodo nuevo no aporta una lectura lista: sus scripts apuntan a otra base de datos.
4. Los problemas que si tiene (allowlist, secuencia silenciosa, falta de indice, falta de busqueda) se pueden corregir en el metodo actual con mucho menos esfuerzo que migrar.

**Lo que si se conserva de `db_vectorial`:**
- El patron de **umbral de similitud y `top_k`** para la busqueda del chatbot, que evita devolver filas irrelevantes al modelo.
- La idea de **vectorizar imagenes del catalogo** (ver "Mejoras propuestas" A), que es un pendiente real del roadmap.
- Si en el futuro se quiere vectorizar imagenes en Node en vez de Python, la via es `@huggingface/transformers` (Transformers.js sobre ONNX) en vez de `torch`: pesa ~300 MB en vez de ~2 GB y evita mantener un runtime de Python. **Ojo:** hay que usar la **proyeccion** (`CLIPVisionModelWithProjection`, 512 dims), no el pooled de la vision tower, y el preprocesado debe ser identico al de `CLIPProcessor`.

### Plan de seguridad: dejar de enviar datos personales a Gemini

> **Estado: IMPLEMENTADO (oct 2026).** `Usuarios` y `Reservas` ya no se vectorizan; las 3 tablas restantes usan allowlist explicita de columnas + denylist por regex; la clave viaja en el header `x-goog-api-key`. Objetivo cumplido: **ningun dato de `Usuarios` ni `Reservas` sale del servidor**.

#### Diagnostico

Hoy `textoDeObjeto` (`Backend/src/embeddings/index.ts:23-35`) concatena **toda** la fila salvo `embedding`. Sin allowlist, eso manda a Google:

| Tabla | Lo que sale hoy | Contiene PII |
|-------|-----------------|--------------|
| `Usuarios` | `correo`, `nombre_usuario`, **`contrasena`** (hash bcrypt) | **Si** |
| `Reservas` | `nombres`, `apellidos`, **`cedula_identidad`**, datos del vehiculo | **Si** |
| `Vehiculos` | modelo, tipo, autonomia, precio | No |
| `Servicios_Tecnicos` | nombre, descripcion, precio | No |
| `Estaciones_Carga` | nombre, direccion, coordenadas | No |

Detalle que agrava el caso: en `Usuarios/controlador.ts` el bcrypt se aplica en las lineas 62-65 y la vectorizacion se dispara en la 71, o sea **el hash ya esta listo cuando se manda**.

El dato relevante: **3 de las 5 tablas que hoy se vectorizan no contienen ni un dato personal. El 100% del riesgo esta en `Usuarios` y `Reservas`.**

#### Decision

1. **`Usuarios` y `Reservas` dejan de vectorizarse por completo.** Es la medida que mas riesgo elimina por menos codigo, y elimina el problema por construccion en lugar de por configuracion (el allowlist se olvida ampliar dentro de seis meses; quitar dos imports no).
2. **Allowlist explicita por tabla** para las 3 restantes, en lugar del "todo menos `embedding`".
3. **Denylist por regex** como segunda capa: correos, cedulas (10-13 digitos), telefonos y cualquier clave parecida a `contrasena` abortan la llamada y loguean alerta. Dos defensas que fallan juntas valen mas que una sola correcta.

Justificacion funcional: el chatbot responde sobre el **catalogo** (vehiculos, estaciones, talleres). Una fila de usuario o reserva no aporta contexto util a esa pregunta, asi que su coste es cero y su riesgo es todo.

#### Medidas complementarias

| # | Medida | Esfuerzo | Impacto | Estado |
|---|--------|----------|---------|--------|
| 1 | Quitar `Usuarios` y `Reservas` de la vectorizacion (quitar los imports en sus 2 controladores) | Bajo | **Elimina toda la PII** | **Hecho** |
| 2 | Allowlist por tabla en `src/embeddings/index.ts`, compartida por `scripts/vectorizar_datos.ts` | Bajo | Estructural, no por configuracion | **Hecho** |
| 3 | Denylist de regex (correo, cedula/telefono, `contrasena`) | Bajo | Defensa en profundidad | **Hecho** |
| 4 | `EMBEDDINGS_ALLOW_REMOTE=false` | Bajo | Modo garantizado sin egress | Pendiente |
| 5 | `EMBEDDINGS_ENABLED=false` | Bajo | Apagar vectorizacion sin redesplegar logica | Pendiente |
| 6 | `EMBEDDINGS_DRYRUN=true` | Bajo | Imprime el texto exacto sin llamar a Gemini (unica forma de verificar el allowlist) | Pendiente |
| 7 | Log de huella SHA-256 del texto enviado (tabla, id, modelo, nº chars) | Medio | Evidencia para auditoria | Pendiente |
| 8 | Mover la key de `?key=` a header `x-goog-api-key` | Bajo | La query string acaba en logs de proxy/plataforma | **Hecho** |
| 9 | Rotar la clave actual de `Backend/.env` y restrictarla en la consola de Google | Bajo | Superficie de credenciales | Pendiente |
| 10 | Banner de proveedor al arrancar + eliminar el fallback silencioso | Bajo | Detecta la averia antes que el usuario | **Hecho** |
| 11 | `.env.example` (ya whitelisteado en `.gitignore:7`, nunca creado) | Bajo | Documenta que variables existen | **Hecho** (Backend, Frontend y Mobile) |
| 12 | Mover `dotenv` de `devDependencies` a `dependencies` | Bajo | El backend no arranca en `npm ci --omit=dev` | **Hecho** |
| 13 | Defensas específicas contra **prompt injection** en `src/rag/index.ts` y `src/modulos/Chatbot/controlador.ts`: denylist de patrones en pregunta/historial, valores del contexto como JSON literal, omisión de valores sospechosos, respuesta fija ante detección y validación de la salida antes de emitirla (también en SSE) | Medio | Reduce prompt injection directo e indirecto sin tocar otras rutas | **Hecho** (nov 2026) |

#### Como quedo implementado

`Backend/src/embeddings/index.ts` es ahora la **unica fuente de verdad** de que sale del servidor:

1. **`COLUMNAS_POR_TABLA`**: allowlist con las 3 tablas y sus columnas. `Vehiculos` (10 columnas de catalogo), `Servicios_Tecnicos` y `Estaciones_Carga` (direccion, horarios, Estado, latitud, longitud).
2. **Tabla fuera de la allowlist = no se vectoriza.** `textoDeFila` devuelve `null` y avisa por consola, asi que anadir una llamada a embeddings en `Usuarios` o `Reservas` **no envia nada** (fallo por construccion, no por configuracion).
3. **`PATRONES_PROHIBIDOS` (denylist)** sobre el texto ya armado: correo, bloque de 7-14 digitos (cedula/telefono) y cualquier `contrase|contrasena|password|clave_hash|secret`. Si coincide, **no se llama a Gemini** y se loguea en `error`.
4. `embeddingDeObjeto` paso a **`embeddingDeFila(tabla, fila)`** y `embeddingDeActualizacion` exige la tabla como primer argumento: no hay forma de vectorizar sin nombrar la tabla.
5. La **clave va en el header `x-goog-api-key`**, no en `?key=` (tambien en `scripts/vectorizar_datos.ts`).
6. `scripts/vectorizar_datos.ts` importa la allowlist y el denylist del servicio: **una sola definicion**, y su lista `TABLAS` quedo en las 3 tablas seguras.

> **`telefono` quedo fuera a proposito.** Es el telefono comercial de los talleres/estaciones (no es un dato personal), pero incluirlo choca con el patron numerico de la denylist. Si mas adelante se quiere que el chatbot lo responda, la opcion limpia es consultarlo por query estructurada y no por RAG.

**Migracion aplicada a la base (oct 2026):** primero se vaciaron los vectores (`SET "embedding" = NULL`) porque se habían calculado con PII dentro; despues se **eliminaron las columnas** con `ALTER TABLE "Usuarios" DROP COLUMN "embedding"` y `ALTER TABLE "Reservas" DROP COLUMN "embedding"`. Ninguna FK ni indice dependia de ellas (las N:M `Usuarios_Reservas` y `Usuarios_Vehiculos` siguen en pie; la FK de `Usuarios` va por `id_usuario`, la de `Reservas` por `id_reserva`). Ademas se **re-vectorizaron las 3 tablas restantes** (`Vehiculos` 6, `Servicios_Tecnicos` 11, `Estaciones_Carga` 5) porque el texto cambio al pasar de "todas las columnas" a la allowlist; si no, los vectores viejos seguirian representando un texto que ya no se envia. La **extension `vector` (pgvector 0.8.2) se mantiene**: la necesitan las 3 tablas del chatbot.

#### El segundo fallo, independiente de la privacidad

**El fallback silencioso era peor que el problema de datos.** Antes, si faltaba la clave, `vectorizar` escribia `vectorHashing`: vectores de 768 dims **aparentemente validos pero semanticamente inservibles**. Ahora `vectorizar()` devuelve `null` con warning, `scripts/vectorizar_datos.ts` falla con mensaje claro y el RAG se detiene si no hay clave. Ninguna fila se llena con vectores falsos.

#### Nota sobre la privacidad frente al coste

Los datos que quedarian despues de aplicar el allowlist son **nombre de modelo, precio, autonomia, nombre de taller, direccion de estacion**: catalogo de productos de una marca de autos. Eso no es informacion personal y su uso en el free tier es legitimo. **La garantia de que el contenido no se usa para entrenar solo existe en el tier de pago**, asi que la mitigacion real es no enviar el dato, no pagar.

### Mejoras propuestas (pendiente de decidir)

> **Estado: ideas anotadas, NADA implementado.** Quedan a la espera de que se decida la forma segura de hacerlo. No son decisiones tomadas.

#### A) Vectorizar imagenes del catalogo

Hoy `Vehiculos` **no tiene columna de imagen**, asi que hay que crear la capa primero.

- **Modelo recomendado: `gemini-embedding-2`.** Es multimodal (texto, imagen, video, audio, PDF) y mapea **imagen y texto al mismo espacio vectorial**, asi que se puede buscar con texto y encontrar imagenes. Dimensiones 128-3072 (recomendadas 128 / 768 / 1536), input hasta 8.192 tokens. Disponible en la **Gemini API** (misma clave actual, free tier).
- **Descartada `multimodalembedding@001`** (1408 dims, el modelo multimodal clasico): solo esta en **Vertex AI**, lo que ataria el proyecto a GCP y a un proyecto con facturacion.
- Pasos propuestos:
  1. Crear `Vehiculo_Imagenes (id_vehiculo FK, ruta, mime_type, embedding vector(N))`. **No** guardar bytes en Postgres: el binario va en disco y luego en Supabase Storage (ya previsto en el roadmap).
   2. Nuevo script `Backend/scripts/vectorizar_imagenes.ts` clonando el patron de `vectorizar_datos.ts`: `WHERE "embedding" IS NULL` -> base64 -> `content.parts: [{ inlineData: { mimeType, data } }]` -> `UPDATE ... SET "embedding" = $1::vector`. Reusar el retardo de 120 ms (rate limit del free tier).
   3. **Enviar texto contextual junto a la imagen** (`Nombre_Modelo` + nombre del archivo): es lo que mas mejora la precision y distingue dos fotos casi iguales del mismo modelo.
   4. indice `CREATE INDEX ... USING hnsw ("embedding" vector_cosine_ops)` (opcional: con pocas filas no hace falta).
- **Decision critica (bloqueante):** si las imagenes se vectorizan con `gemini-embedding-2` y el texto se queda en `gemini-embedding-001`, **los vectores no son comparables** y `<=>` no significa nada entre modalidades. Dos salidas:
   - (a) **Re-vectorizar todas las tablas** con `gemini-embedding-2` a 768 dims (recomendado: ademas mejora el multilingue y el RAG).
   - (b) Columna aparte y limitarse a busqueda imagen -> imagen.

> **Recomendacion operativa (imagenes del catalogo):** para la **muestra visual** del frontend (catalogo/vehiculos), no se recomienda guardar las imagenes en `bytea` ni en Large Objects dentro de PostgreSQL. **Usar Supabase Storage + guardar solo `imagen_url` en la BD** (o tabla `Vehiculo_Imagenes` para galeria). Esto mantiene la BD ligera, aprovecha CDN/cache y facilita el despliegue (ver **"9. Gestion de imagenes del sistema"** mas abajo).

### 9. Gestion de imagenes del sistema

**Principio:** separar almacenamiento de archivos binarios del motor de base de datos. Los **bytes** van a un object storage (S3-compatible), los **metadatos** quedan en PostgreSQL.

#### 9.1 ¿Donde guardar las imagenes?

| Opcion | Ubicacion de archivos | Peso de la BD | Rendimiento | CDN/Cache | Notas |
|---|---|---|---|---|---|
| **`bytea`** | Dentro de PostgreSQL | Alto (dumps incluyen binarios) | Lento al listar (trae bytes si se selecciona) | No | A evitar. Restaura todo dentro del Postgres de Supabase. |
| **Large Objects (OID)** | Dentro de PostgreSQL (`pg_largeobject`) | Alto | Mejor con streaming, pero dentro del cluster | No | Requiere borrado manual (el OID no se elimina al borrar la fila). Mas codigo para subir/descargar. |
| **Supabase Storage + URL** | Fuera de Postgres (S3-compatible) | **Bajo** (solo texto/URLs) | **Optimo** (el navegador descarga directo) | **Sí (CDN global)** | **Recomendado**. Aprovecha Image Transformations, URLs firmadas y cache HTTP. |

> **Conclusión:** usar **Supabase Storage** para las imágenes y guardar **únicamente la ruta/URL** en la base de datos.

#### 9.2 Límites relevantes (Supabase Free Tier)

| Recurso | Free Tier | Observacion |
|---|---|---|
| **Storage** | **1 GB** | Suficiente para el catalogo si se optimizan en WebP/JPG comprimidos. |
| **Tamaño máx. por archivo** | **50 MB** | No subir >50 MB. Fotos comprimidas (200–500 KB) cumplen sin problema. |
| **Egress (descargas)** | **5 GB sin cache + 5 GB con cache** | Con CDN y `Cache-Control` el consumo baja considerablemente. |
| **Global file size** | 50 MB | En Free no se puede aumentar; pasar a Pro para subir a 500 GB. |

#### 9.3 Esquema de base de datos propuesto

**Opción A (foto principal por vehículo) – recomendada para empezar:**

```sql
ALTER TABLE "Vehiculos" ADD COLUMN "imagen_url" TEXT;
```

**Opción B (galería de fotos) – mejor a futuro:**

```sql
CREATE TABLE "Vehiculo_Imagenes" (
  "id_imagen" SERIAL PRIMARY KEY,
  "id_vehiculo" INT NOT NULL REFERENCES "Vehiculos"("id_vehiculo") ON DELETE CASCADE,
  "url" TEXT NOT NULL,
  "es_principal" BOOLEAN DEFAULT FALSE,
  "orden" INT DEFAULT 0
);
```

Se recomienda **empezar con Opción A**. Si se requiere más de un ángulo, migrar a la tabla `Vehiculo_Imagenes` sin romper lo existente.

#### B) Privacidad: allowlist de columnas antes de enviar a Gemini (riesgo actual)

> **Resuelto como decision: ver "Plan de seguridad: dejar de enviar datos personales a Gemini" mas arriba.** Se conserva esta seccion como registro del problema detectado.

Hoy el texto que sale a Gemini se arma con **todas** las columnas de la fila salvo `embedding`:
`Backend/src/embeddings/index.ts:23-35` (`textoDeObjeto`, en tiempo real en cada POST/PUT) y `Backend/scripts/vectorizar_datos.ts:64-73` (`textoDeFila`, batch).

Eso significa que hoy se envian datos personales:

| Tabla | Lo que sale a Google |
|-------|---------------------|
| `Usuarios` | `correo`, `contrasena` (hash bcrypt), `nombre_usuario` |
| `Reservas` | `nombres`, `apellidos`, **`cedula_identidad`** |

- `contrasena` es un hash bcrypt con **salt 10** y **no sale del servidor** (los controladores seleccionan solo campos publicos).
- `cedula_identidad`, correos y nombres son datos personales; el chatbot no los necesita para responder.
- **Mejora propuesta:** sustituir el "todo menos `embedding`" por una **allowlist por tabla** (solo las columnas que aportan significado semantico), excluyendo `contrasena`, `cedula_identidad`, `correo` y cualquier otra sin valor para el RAG. Alternativa mas simple si no se quiere tocar codigo: **no vectorizar `Usuarios` ni `Reservas`** (el chatbot catalogo/estaciones/talleres no las necesita).

#### C) Terminos de Google sobre el uso de los datos enviados

Segun los [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms) (vigentes Mar 23 2026):

- **Unpaid / free tier:** Google **si usa** el contenido enviado para mejorar sus productos y **human reviewers pueden leer, anotar y procesar** las entradas y salidas. En la practica, tratar el free tier como "cualquier dato que no pondrias en un email".
- **Paid:** Google **no** usa los prompts (incluidos archivos, imagenes o documentos) ni las respuestas para mejorar productos; solo los loguea por tiempo limitado para detectar abuso.
- En EEA / Suiza / Reino Unido aplican los terminos de "Paid Services" **tambien al free tier**.
- Dato adicional ya correcto en el proyecto: la API key vive en `Backend/.env` y **nunca** en `Mobile/` ni `Frontend/`.

---

### Plan de Grafana

Se acuerda incorporar Grafana OSS, comenzando en Windows con una conexión directa a PostgreSQL y un panel de estadísticas de reservas. El primer avance no requiere Prometheus. Para Grafana se creará un usuario específico de solo lectura; `postgres` es el usuario actualmente configurado en el backend, no el usuario previsto para los paneles.

Orden acordado: conexión y reservas → salud del backend con Prometheus → eventos de uso de estaciones y talleres → pronóstico semanal de reservas mediante regresión lineal. **Actualización del 11 de noviembre de 2026:** Grafana local está instalado y responde en el puerto 3000; el usuario informó que conectó PostgreSQL y creó los paneles. El frontend web ya incrusta reservas y estaciones en la nueva sección administrativa `Gráficos`, con tarjetas de análisis desde la API. La visualización autenticada, el SQL de los paneles y el usuario de solo lectura aún no se han verificado. El alcance, los indicadores, la validación y las tareas están en [Plan-Grafana.md](Plan-Grafana.md).

Decisiones de la integración web: reutilizar `lucide-react` y la paleta administrativa; separar los iframes en componentes; solicitar tema oscuro, período móvil de 30 días y actualización cada 10 segundos; calcular interpretaciones deterministas con datos de PostgreSQL, sin IA ni datos mock. Los reportes PDF se generan con `pdfmake` en `Frontend/src/utils/reportesGraficos.ts`: consumen `GET /api/reportes/graficos`, presentan tablas y descargan el archivo directamente. Los errores de analítica se muestran explícitamente y no se traducen en ceros. Las estaciones reflejan estados del catálogo, no telemetría de ocupación. Las URLs de Grafana siguen apuntando a `localhost:3000` y están centralizadas en `Frontend/src/config/grafana.ts`; deberán configurarse para el alojamiento final. La sesión de Grafana permanece independiente de Quantum.

Gotcha resuelto en el diagnóstico: `allow_embedding = true` debe estar dentro de `[security]` en `conf/custom.ini`. Una línea fuera de sección no habilita la incrustación y Grafana responde con `X-Frame-Options: deny`. Reiniciar el servicio tras guardar. Se confirmó posteriormente que el bloqueo dejó de aparecer; una redirección a `/login` sigue siendo esperable sin sesión de Grafana.

Los paneles se prepararán localmente y luego se trasladarán como configuraciones a una instancia alojada, conectada a la base de producción según la migración prevista a Supabase. El alojamiento de Grafana y Prometheus permanece por definir. No se publicarán contraseñas ni datos personales en los paneles.

## 7. Comandos utiles

### Backend
```
cd Backend && npm run dev        # nodemon + ts-node, puerto 4000 (requiere PostgreSQL local + .env)
```

### Movil
```
cd Mobile && npm start           # expo start
npm run start:lan                # QR en la misma Wi-Fi
npm run start:tunnel             # QR sin depender de la red local
npm run start:localhost          # emulador en la PC
npm run android:build            # recompila el development build Android
npm run android / ios / web
npm run prebuild
npm run lint                     # eslint + prettier check
npm run format
```

### Web
```
cd Frontend && npm run dev | build | lint | preview
```

---

## 8. Referencias

- Arquitectura general: `docs/Arquitectura.md`
- Base de datos: `docs/base-datos.md`
- Endpoints: `docs/Api.md`
- Funcionalidades por rol: `docs/Funcionalidades.md`

## Actualización visual posterior — diciembre de 2026

El detalle consolidado de la aplicación del diseño Tesla en Web, el alcance por rol de los
reflejos, el ajuste del mapa Mobile y los divisores de tarjetas está en
[`Actualizacion-visual-diciembre-2026.md`](Actualizacion-visual-diciembre-2026.md). No se cambiaron
Backend, base de datos, permisos ni dependencias.

## Actualizaciones implementadas en noviembre de 2026

1. **QR de reserva desde la BD**: el codigo mostrado al invitado no se inventa en el frontend. `POST /api/reservas` devuelve el `Codigo_Reserva` generado por PostgreSQL y `CreacionQr.tsx` genera el PNG con `qrcode`. La UI usa una ventana de confirmacion con resumen, titulo "Este es el QR de tu reserva" y descarga.
2. **Proyeccion separada del modulo de graficos**: la proyeccion vive en su propia pestana administrativa. `Reportes.proyeccion` usa los ultimos 30 dias de `Reservas`, rellena dias sin registros con cero, calcula regresion lineal y permite horizontes 7/30. `chartjs-node-canvas` genera el grafico en backend.
3. **Consistencia visual privada**: los estilos de cliente y administrador se centralizan en `diseno-privado.css`. El fondo actual es `#e1ffbd`; se conservan tarjetas, franjas, sombras y colores existentes, y se unifican iconos en contenedores blancos de 56px con borde negro, radio de 16px, padding y centrado flex. Los textos exteriores relevantes son negros y negrita.
4. **Accesibilidad visual de rutas y filtros**: los datos "5 min / En auto", el filtro "Mostrar solo disponibles ahora", "Ver todas", la nota de ruta y la ayuda de emergencias tienen contraste negro y pesos tipograficos consistentes, sin alterar su comportamiento.

## Actualización final — noviembre de 2026

1. **Catálogo inicial de repuestos en web**: se eligió una primera implementación local para validar la experiencia visual con el Cliente. La pestaña usa iconos existentes de `lucide-react`, muestra los repuestos proporcionados por el proyecto y reserva un espacio vacío para las imágenes reales. Los precios se muestran como `Consultar` y la tienda inicial como `Quantum Repuestos` hasta contar con datos definitivos.
2. **Futura persistencia de repuestos**: la base de datos y la API todavía no tienen un módulo de repuestos. La migración a datos reales requiere definir tabla, CRUD administrativo, URLs de imagen y permisos antes de conectar la pantalla.
3. **Google Mobile**: se reutiliza el Client ID público de Google mediante `EXPO_PUBLIC_GOOGLE_CLIENT_ID` y el endpoint existente `/api/auth/google`. Se agregaron `expo-auth-session` y `expo-web-browser`; el token devuelto se guarda con el mismo mecanismo de autenticación normal de Mobile.
4. **Fondo privado web**: Cliente y Administrador usan fondo blanco en el lienzo principal. No se cambian las cards, iconos, botones ni funcionalidad al modificar este fondo.

18. **Asistencia Vial y catalogo publico (diciembre de 2026)**: `Asistencias_Viales` tiene
CRUD privado por `id_usuario` para el rol `Auxiliares Viales` y un GET publico para el
catalogo del Cliente. La pantalla mantiene el nombre de ruta `emergencias` por compatibilidad
con la navegacion, pero la interfaz se presenta como Asistencia Vial. Sus servicios se
muestran con precios en Bs., telefono, enlace WhatsApp e imagen local por nombre desde
`Frontend/assets/Asistencia Vial/`; no se agregan columnas de imagen a la tabla.
19. **Mapa de Talleres y Tiendas (diciembre de 2026)**: se eligio un endpoint estructurado
`GET /api/productos/tiendas/mapa` en lugar de usar similitud vectorial para coordenadas. La
consulta agrupa por tienda y coordenadas, filtra disponibilidad y stock, y devuelve el
conteo de ofertas. El Frontend reutiliza `MapaLugar` y `useRutaCercana`; talleres y tiendas
comparten interaccion, pero se distinguen por icono y color. El cambio de nombre del sidebar
es solo de presentacion y no cambia permisos.

20. **Mejoras visuales y de experiencia en Mobile (diciembre de 2026)**: se mantuvo la
separacion de responsabilidades existente y se limitaron los cambios al frontend movil.
`VehiculosScreen` usa fotografias y galerias locales de `Mobile/assets`; el detalle conserva
los datos de la API y agrega flechas, indicadores, autoplay de 4 segundos, ciclo circular y
pausa temporal del carrusel. Las cards del catalogo usan una division negra de 1px entre la
imagen y la informacion.

21. **Reserva gratuita y confirmacion QR en Mobile**: no se creo ningun endpoint ni se altero
la base de datos. `ReservasScreen` conserva `POST /api/reservas`, elimina lenguaje de pago y
recibe el `Codigo_Reserva` real. `ReservaQr` mantiene la matriz y el contenido del QR; el modal
centrado con `ScrollView` lo muestra completo y `react-native-view-shot@4.0.3` captura el marco
blanco como PNG. `expo-media-library@18.2.1` solicita permiso y guarda el archivo en la galeria.
La escritura en galeria requiere validacion manual en Expo Go o Development Build con permisos
del dispositivo.

22. **Ajustes visuales sin cambio de logica**: los mapas de Cliente usan ahora una altura comun
de 640px en Estaciones y Talleres; OSRM, geolocalizacion, marcadores y rutas permanecen
sin cambios. El login solo reordena Google sobre el acceso normal y conserva OAuth/Client ID.
El FAB del chatbot añade un borde negro de 1px. Los ajustes Tesla se limitan al contenido Web
privado y el Mobile conserva su identidad visual. No se modificaron Backend ni PostgreSQL.

23. **Rediseño Retail-X del Web (diciembre de 2026)**: los roles Cliente, Auxiliar Vial,
Comerciante y Administrador usan el estilo definido en `docs/Diseno ventas e invetario.md` a
través de `Frontend/src/styles/diseno-ventas-inventario.css`. Se mantienen rutas, permisos,
contenido, datos y acciones. El sidebar usa fondo petróleo, texto blanco y selección blanca con
texto negro; las tarjetas, filtros y cabeceras usan franja superior negra de 4 px, hover con
borde negro fino y se eliminó el efecto de reflejo decorativo. El chatbot conserva el RAG y el
stream SSE; la causa verificada de la falta de conexión fue que el backend no estaba levantado
en el puerto 4000. El Web ahora revalida el estado del chatbot al abrirlo.

24. **Ondas decorativas compartidas en Mobile (diciembre de 2026)**: la forma, capas y
degradados de la onda inferior Web se reproducen con `react-native-svg` en
`Mobile/src/View/components/FooterWave.tsx`. `PantallaPrivadaConOnda` es el contenedor común de
las escenas autenticadas y mantiene las ondas fuera de los `ScrollView`, con el fondo raíz debajo,
las ondas en `zIndex: 0` y el contenido en `zIndex: 1`. Esta decisión evita que los fondos opacos
de los `ScrollView` oculten la decoración y evita que la onda intercepte toques.

La variante central usa la misma geometría azul rotada en diagonal y con opacidad controlada para
extender la identidad visual por el fondo sin tapar cards, textos, mapas ni botones. La navegación
inferior y el chatbot permanecen funcionales. La onda superior continúa centralizada en
`HeaderWave`; Repuestos y Asistencia Vial se integraron a `EncabezadoPrivado` para no duplicar
el diseño.
