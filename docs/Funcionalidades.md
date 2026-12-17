# Funcionalidades - Quantum / Voltus

## Actualizacion: enrutamiento movil por calles

Las pantallas Mobile de Estaciones de Carga y Talleres Autorizados ahora muestran rutas reales por calles mediante OSRM. El usuario puede seleccionar otro destino; la ruta anterior se elimina y se solicita la nueva usando su ubicacion actual. La geometria se dibuja con `Polyline` de `react-native-maps`.

La funcionalidad usa `RutasService` y `UseRutaViewModel`, gestiona permisos, cancelacion de solicitudes, errores de conexion y destinos sin ruta. No usa lineas rectas como respaldo ni agrega dependencias nativas.

Catalogo de funcionalidades de la app por **rol de usuario**, en la **app movil** (`Mobile/`) y el **frontend web** (`Frontend/`).

### Actualizacion visual del frontend web (noviembre de 2026)

Las interfaces privadas de cliente y administrador usan fondo general `#e1ffbd`; el sidebar conserva sus opciones por rol. Las tarjetas y divs principales usan relleno `#edf7f5`, texto negro en negrilla, bordes suaves, sombras ligeras, franja verde superior y lineas separadoras decorativas. Los iconos tienen contenedores blancos con borde negro, esquinas redondeadas, margen y alineacion centrada; los datos de rutas tienen borde negro redondeado.

En el inicio del cliente, este diseno se aplica al vehiculo propio, las acciones "Buscar estacion", "Iniciar carga", "Planificar viaje" e "Historial", las estaciones cercanas, el historial de cargas y la tarjeta "Ruta inteligente". Los titulos de seccion y encabezados privados se muestran en mayusculas y una sola linea horizontal cuando el espacio lo permite. Se elimino el mensaje auxiliar de ubicacion en la pantalla de Emergencias.

> **Estaciones en Gráficos (noviembre 2026):** `components/GraficoEstaciones.tsx` incorpora el dashboard `add5j8r`, panel `1`, debajo del análisis de reservas, con tema oscuro y actualización cada 10 segundos. Las tarjetas inferiores consultan `GET /api/estaciones-carga` y muestran total, estado «Disponible», registros sin estado y distribución de estados. Reflejan el catálogo actual, sin inferir ocupación, uso ni conectores libres; incluyen estados de carga, error y catálogo vacío. La autenticación de Grafana continúa siendo independiente y el SQL interno del panel no se ha verificado.

> **Actualización de Gráficos (noviembre 2026):** el iframe de reservas utiliza `panelId=panel-1`. Las tarjetas inferiores muestran resultados e interpretaciones desde `GET /api/reservas`: total, pendientes, confirmadas/entregadas, modelos con mayor cantidad y fechas de mayor actividad (incluye empates). La consulta se repite cada 10 segundos y distingue errores de períodos sin reservas. El resumen abarca fechas desde hace 30 días hasta hoy, inclusive; es independiente del SQL interno de Grafana, cuya equivalencia aún requiere validación. El login de Grafana sigue siendo necesario y el contenido del panel no se ha verificado en una sesión autenticada.

> **Gráficos del administrador (web, estado consolidado al 11 de noviembre de 2026):** menú administrativo `Panel`, `Usuarios` y `Gráficos`; icono `ChartNoAxesCombined` de `lucide-react`. `PaginaGraficos.tsx` presenta, en orden, el panel de reservas, sus tarjetas de resultados e interpretación, el panel de estaciones y sus tarjetas de resultados e interpretación, y el panel **"Modelo más reservado"** (componente `GraficoModeloMasReservado.tsx`, iframe Grafana `adljdq9/modelo-mas-reservado`, panel `1`) debajo del último gráfico. Conserva encabezado privado, paleta oscura, tarjetas y distribución adaptable de dos columnas que pasa a una en pantallas pequeñas. No se muestran métricas simuladas ni se ha integrado esta pantalla en Mobile. Los iframes requieren acceso autorizado a Grafana; el login de Quantum no inicia sesión en Grafana. Ver operación y verificaciones en [Plan-Grafana.md](Plan-Grafana.md#integración-en-el-administrador-web-11-de-noviembre-de-2026).

> **Reportes PDF del administrador (noviembre de 2026):** cada gráfica tiene un botón `Generar reporte PDF` debajo. El botón consume `GET /api/reportes/graficos`, protegido para administradores, y descarga un PDF generado con PDFMake. El documento incluye la tabla real proveniente de PostgreSQL para el análisis correspondiente y una breve descripción determinista: reservas por fecha/modelo/estado, ranking de modelos o distribución de estados de estaciones. Mantiene la franja verde oscura, el diseño claro de los botones del inicio del cliente y no incluye datos personales de las reservas.

> **Inicio invitado (web, nov 2026):** las 3 cards del catálogo destacado muestran imágenes de detalle propias y textos cortos: `Equte volante.png` + confort al volante (KAIYI EQUTE), `Pantalla nexus plus.png` + tecnología de pantalla (NEXUS PLUS) y `E4 Montanero botones.png` + confort interior (E4). Las cards llevan borde de **2px** en negro suavizado (`rgba(0,0,0,0.65)`) y **24px** de radio. El bloque **"La experiencia de conducir un Quantum"** reproduce `video dentro del auto2.mp4` en **loop** y a **ancho completo de viewport**; el video de carga eléctrica se reemplazó por `carga electrica2.mp4` conservando su ancho. Cambios en `PaginaInicio.tsx`, `config/multimedia.ts` y `styles/paginas.css`.

> **Estaciones del cliente (web, nov 2026):** las tarjetas de resumen "Estaciones cerca / Puntos libres / Operativas" adoptan el mismo relleno `#9DB69D`, borde blanco, radio de 12px y separación de 16px que las tarjetas de estación (por ejemplo, "Subestación de Villa Tunari (Cruce San Mateo)"). Cambio en `styles/diseno-privado.css`.

Los roles se determinan por `Roles.Nombre` (string) y se reflejan en los flags de `useAuth()`: `esInvitado`, `esCliente`, `esAdministrador`.

### Actualizacion funcional consolidada (noviembre de 2026)

- El frontend web privado usa fondo general `#e1ffbd`; las tarjetas conservan superficies claras, franjas verdes, separadores, sombras y texto exterior negro en negrita.
- Los iconos de cliente y administrador usan contenedores blancos con borde negro, radio de 16px, padding, margen y centrado flex. Los datos de rutas tambien usan bordes negros redondeados.
- En las pantallas del cliente, textos como "Mostrar solo disponibles ahora", "Ver todas", la nota de ruta y la ayuda de emergencias se presentan en negro y negrita.
- La reserva web del invitado muestra un resumen previo. Tras guardar y confirmar, aparece una ventana emergente titulada **"Este es el QR de tu reserva"**, con el codigo real de `Reservas.Codigo_Reserva`, QR legible generado con `qrcode` y descarga PNG.
- El panel del administrador tiene una pestana independiente **Proyeccion** en el sidebar. Permite 7 dias o 1 mes, consulta la API protegida, usa regresion lineal sobre las reservas recientes y muestra una interpretacion automatica.

> **Estado general**: La gran mayoria de pantallas usan **datos mock hardcodeados**. Solo login/registro, y (en el movil) las pantallas de Estaciones, Talleres, Vehiculos y Reservas consumen la **API real**. Detalle por pantalla al final.
>
> **Cambios sept 2026 (frontend web)**: se elimino el **fallback a mocks** de los services (si la API falla o devuelve lista vacia, la UI muestra **listas vacias**, nunca datos falsos); el CRUD de usuarios del admin ahora **crea/elimina via `/usuarios`** y el token JWT viaja en **cookie httpOnly** en todas las peticiones. El codigo de confirmacion de reserva sigue generado en el cliente (pendiente de campo en BD).
>
> **▶ Trabajo pendiente (a realizar durante los proximos dias)**: ver la **seccion 6 "Pendientes funcionales (tablero de kanban)"** al final de este archivo. Incluye la mejora de CSS del frontend web y mobile.

---

## Justificacion practica

La justificacion practica responde no a "con que esta hecho" sino a **para que sirve en el dia a dia y que problema concreto resuelve**. Se sostiene en los tres actores del sistema.

### Para el potencial cliente: comprar sin depender de un vendedor
Hoy el interesado no encuentra precios actualizados, colores por modelo ni fichas tecnicas. En la practica el sistema le permite ver el **catalogo con precios, ficha tecnica y colores reales por modelo** (N:M `Vehiculos_Colores`), resolver dudas con el chatbot en el momento e **iniciar una reserva en linea con estado y confirmacion**, en vez de un mensaje de WhatsApp sin seguimiento.
**Beneficio**: menos friccion y menos oportunidad de venta perdida; descarga al personal de tareas repetitivas.

### Para el propietario: resolver la operacion diaria
El dueno de un electrico tiene dos preguntas reales cada dia: *¿donde cargo?* y *¿donde lo reparo?*. El sistema las responde con **mapa, ubicacion del usuario y ruta por calles (OSRM)** hacia la estacion o taller mas cercano, mas el **boton SOS** para emergencias y consultas de **mantenimiento y repuestos** por el chatbot.
**Beneficio**: el sistema se usa despues de la compra; ese uso continuo da retencion y posventa real.

### Para el personal de Quantum: menos trabajo manual y mas control
Hoy la informacion vive en Excel, papel y WhatsApp. En la practica el panel administrativo permite registrar y actualizar **vehiculos, precios y colores** en un solo lugar; **seguir reservas y solicitudes con estado** (pendiente, confirmada, entregada); consultar **reportes** (reservas por periodo, pendientes vs. confirmadas, modelos mas pedidos); y **controlar por rol** quien ve y edita que.
**Beneficio**: se elimina la duplicacion, el error manual y el "se me paso la solicitud"; el mismo esfuerzo atiende mas reservas.

### Para la empresa: ventaja en un mercado de producto nuevo
Vender electricos tiene una barrera extra: la desconfianza sobre autonomia y carga. Una plataforma que **centraliza, localiza puntos de carga y responde dudas con informacion oficial** ataca esa barrera y ademas genera **datos propios** (que modelos se consultan, cuantas reservas) que hoy no existen. No solo ordena lo que hay: **habilita decisiones comerciales antes imposibles**.

> **En una frase**: el proyecto se justifica en la practica porque reemplaza procesos manuales, dispersos y sin seguimiento por flujos digitales concretos —catalogo y reserva para el cliente, carga y asistencia para el propietario, y gestion con reportes para el personal—, sobre informacion verificada y accesible desde el movil o la web.
>
> **Regla para la defensa**: la **justificacion tecnologica** dice *por que este stack resuelve bien el problema*; la **practica** dice *que mejora concreta produce en la operacion y la experiencia*. Presentarlas juntas y cerrar con el cuadro **problema real -> funcion del sistema -> beneficio practico**.

---

## Roles y acceso

| Rol | Flags | Descripcion |
|-----|-------|-------------|
| **Invitado** (sin login) | `esInvitado` | Usuario sin cuenta; ve catalogo, vehiculos y reservas |
| **Cliente** / usuario con vehiculo electrico | `esCliente` | Usuario logueado con rol Cliente: carga, talleres, emergencias |
| **Administrador** | `esAdministrador` | Usuario logueado con rol Administrador: panel y gestion de usuarios |
| **Comerciante** | `esComerciante` + `esCliente` | Usa las pestañas del Cliente y gestiona únicamente sus propios repuestos |

---

## 1. Funcionalidades del INVITADO

### 1.1 Inicio (Movil: `InicioScreen.tsx` / Web: `PaginaInicio.tsx`)
- Hero de bienvenida con la marca Voltus.
- Estadisticas rapidas.
- **Modelos Destacados** en Mobile con exactamente tres cards estaticas: KAIYI EQUTE,
  NEXUS PLUS y E4 MONTANERO. Cada card usa su imagen local de `Mobile/assets`,
  conserva sus datos visuales y tiene una linea decorativa de separacion entre imagen y texto.
- El carrusel de modelos destacados y la seccion visual **Agenda tu Test Drive** fueron
  eliminados exclusivamente de la interfaz movil del invitado.
- Boton para ver los vehiculos (web: `alVerVehiculos`).

### 1.2 Catalogo de Vehiculos (Movil: `VehiculosScreen.tsx` / Web: `PaginaVehiculos.tsx`)
- **Integrado con la API real** (movil: `VehiculosService.obtenerVehiculos` + `ColoresService.obtenerColores`).
- Listado del catalogo con datos de la tabla `Vehiculos` (nombre, tipo, autonomia, carga rapida, precio `Precio_USD`).
- Las seis cards del catalogo movil usan fotografias locales especificas de `Mobile/assets`,
  con la imagen ocupando aproximadamente la mitad de la card y una linea negra de 1px entre
  la imagen y el nombre del modelo. La imagen se presenta con `resizeMode="contain"`.
- **Vista de detalle** (web) por modelo: selector de **colores** con la paleta del API; se muestran los colores de la N:M `Vehiculos_Colores` y, si el modelo no tiene relaciones, su **color principal** (`id_color`, devuelto por el GET como fallback). En el movil, si el array `colores` viene vacio cae al `id_color`. Ademas la **ficha tecnica** (autonomia, bateria, velocidad maxima, carga, asientos, traccion).
- La vista de detalle movil conserva la galeria local correspondiente a cada modelo. El carrusel
  admite gestos, flechas laterales, indicadores, autoplay cada cuatro segundos, ciclo circular y
  pausa temporal despues de una interaccion manual; sus temporizadores se limpian al abandonar
  la pantalla.
- Sombras/colores con opacidad calculados en JS.
- Web: boton para **reservar** un vehiculo (pasa el vehiculo a la pantalla de reservas).

### 1.3 Reservas (Movil: `ReservasScreen.tsx` / Web: `PaginaReservas.tsx`)
- Seleccion de **modelo** (desde la API `GET /vehiculos`, muestra precio) y **color** (colores **desde la API** `GET /colores`), con form de **datos personales** (nombres, apellidos, cedula). En el web, al reservar se muestran **solo los colores disponibles de cada modelo** (sin paleta generica); si el modelo no tiene colores, se indica "Este modelo aún no tiene colores disponibles".
- **Validacion de campos** con errores por campo (nombres/apellidos ≥2 caracteres, cedula 6-10 digitos, modelo y color requeridos).
- **Modal de confirmacion** de reserva con:
  - Datos del cliente y del vehiculo (modelo, color).
  - Boton **"Confirmar reserva"** en web y Mobile; las reservas no requieren pago.
- Al confirmar **guarda la reserva en la API** (`POST /reservas`) con nombres, apellidos, cedula, modelo y color (FK). Genera **codigo de confirmacion**.
- Mobile elimina de su flujo todos los textos de pago, reembolso y precio de reserva. El precio
  de venta del vehiculo se conserva y se identifica como tal cuando corresponde.
- Mobile actualiza los colores desde los datos disponibles del modelo cada vez que cambia la
  seleccion, restableciendo el color si deja de estar disponible. Los botones de detalle pueden
  entrar a Reservas con modelo y color preseleccionados.
- Movil: es un **class component** (unico en el proyecto).
- Tras confirmar, Mobile muestra un modal centrado con scroll interno, cierre mediante `X`, datos
  reales de la reserva, el codigo QR completo y un boton para guardarlo como PNG en la galeria.
  El texto de seguimiento indica que un asesor de QuantumApp se pondra en contacto.

---

## 2. Funcionalidades del CLIENTE (usuario con vehiculo electrico)

### 2.1 Inicio del Cliente (Movil: `InicioScreen_usuario_vehiculo.tsx` / Web: `PaginaInicioCliente.tsx`)
- **Panel del vehiculo propio** con **anillo de bateria** (colores segun nivel: verde ≥50%, naranja ≥20%, rojo <20%).
- **Acciones rapidas**.
- **Carrusel de estaciones cercanas** (mock `NEARBY_STATIONS`), con tarjetas que marcan estaciones llenas (`available === 0`).
- **Historial de cargas** (mock `HISTORY`).
- Web: ademas banner de ruta inteligente.

### 2.2 Estaciones de Carga (Movil: `EstacionesScreen_usuario_vehiculo.tsx` / Web: `PaginaEstaciones.tsx`)
- **Integrado con la API real** (`EstacionesService.obtenerEstaciones`).
- **Ubicacion del usuario** (expo-location).
- **Mapa** con las estaciones (react-native-maps en movil; **Leaflet en web**, ver `components/MapaLugar.tsx`).
- En Mobile el contenedor visual del mapa usa `640px`, igual que Talleres, conservando el ancho,
  controles, marcadores y desplazamiento vertical de la pantalla.
- **Ruta en auto (web)**: `useRutaCercana` compara tiempos de viaje con OSRM Table entre las estaciones filtradas y dibuja con Route el recorrido al destino accesible mas rapido. Ubicacion mediante `useUbicacion`; permite elegir otro marcador o volver al mas cercano. Muestra distancia y tiempo; si falla, informa el error sin dibujar una recta.
- **Buscador** y **filtros por tipo de conector** (CCS, CHAdeMO, Tipo 2, Tesla).
- Toggle de **solo disponibles/abiertas** y **estadisticas** (total, activas). Las 3 tarjetas de resumen ("Estaciones cerca", "Puntos libres", "Operativas") usan desde nov 2026 el mismo relleno `#9DB69D`, borde blanco, radio de 12px y separacion de 16px que las tarjetas de estación del cliente (`styles/diseno-privado.css`).
- Tarjetas de servicio con disponibilidad, precio, rating, conectores, 24 horas.

### 2.3 Talleres Autorizados (Movil: `TalleresScreen_usuario_vehiculo.tsx` / Web: `PaginaTalleres.tsx`)
- **Integrado con la API real** (`TalleresService.obtenerTalleres` + `useTalleresViewModel`).
- **Ubicacion del usuario** (permiso + coordenadas).
- **Mapa** con talleres; se resalta el **taller mas cercano** (calculo Haversine) y el **taller seleccionado para ruta**.
- En Mobile el contenedor visual del mapa tiene altura ampliada a `640px`, sin modificar rutas,
  marcadores, geolocalizacion ni comunicacion con el backend.
- **Ruta en auto (web)**: mismo flujo que Estaciones, aplicado a talleres filtrados. Destinos sin acceso vial se omiten; muestra distancia y tiempo estimados.
- **Buscador** por direccion y toggle **"solo abiertos/disponibles"** (`Estado === 'disponible'`).
- **Estadisticas**: total, disponibles, con telefono.
- Tarjetas con estado abierto/cerrado, tiempo de espera, especialidades, rating.

### 2.4 Emergencias (Movil: `EmergenciasScreen_usuario_vehiculo.tsx` / Web: `PaginaEmergencias.tsx`)
- **Boton SOS** con animacion de pulso.
- **Tarjeta de servicio de salud**.
- **Contactos de emergencia**.
- **Consejo de seguridad**.

---

## 3. Funcionalidades del ADMINISTRADOR

### 3.1 Panel / Inicio del Administrador (Movil: `Interfaz_Administrador_Inicio.tsx` / Web: `PaginaPanel.tsx`)
- **Banner de bienvenida**.
- **Estadisticas** (totales reales desde la API: vehiculos, estaciones, usuarios).
- **Gestion de contenido** en tarjetas con conteos reales (vehiculos, estaciones, usuarios y talleres via `/servicios-tecnicos`).
- Se quitaron los valores hardcodeados ("Ingresos", "Actividad reciente") y el conteo fijo de talleres (sept 2026).

### 3.2 Gestion de Usuarios (Movil: `Interfaz_Administrador_usuarios.tsx` / Web: `PaginaUsuarios.tsx`)
- **Web (sept/oct 2026)**: lista real desde `GET /usuarios` (sin campos inventados; el rol se deriva de `id_rol`), **crear** usuario via `POST /usuarios` (nombre, correo, contrasena y rol elegido en un **combobox cargado desde `GET /clientes`**, la tabla `Roles`, para que el administrador escoja el rol) y **eliminar** via `DELETE /usuarios/:id`, ambos con refresco de la lista tras la operacion. **Buscar** por nombre/correo y **filtrar por rol**.
- **Suspender/reactivar se quitaron** en el web: la tabla `Usuarios` no tiene campo de estado para persistirlo (no se debe simular).
- Movil: sigue siendo CRUD **mock** (`INITIAL_USERS`).

### 3.3 Productos del Comerciante

- La tabla PostgreSQL `Productos` ya existe con tienda, producto, categoría, precio en
  bolívares, stock, disponibilidad, latitud, longitud y `embedding vector(768)`. La
  categoría se selecciona en un combobox y solo admite `Exclusivos de vehículos eléctricos`,
  `Carrocería e iluminación` o `Accesorios de carga`.
- Cuando `Stock = 0`, el trigger de la base fuerza `Disponible = FALSE`; la interfaz
  puede representarlo como “No”.
- El formulario web, el listado, la edición, la eliminación y el filtro de stock están
  conectados a la API real; cada comerciante ve y modifica únicamente sus productos.
- El chatbot consulta `Productos` mediante la allowlist y recupera únicamente productos
  disponibles con stock. Las coordenadas están listas para una futura vista de mapa y
  deben usarse mediante consultas estructuradas.

### 3.4 Catálogo dinámico de Repuestos (Cliente y Comerciante)

- La pestaña `Repuestos` está disponible para Cliente y Comerciante y consulta productos
  reales desde PostgreSQL; no utiliza el catálogo estático anterior.
- El selector de tiendas se carga desde `GET /api/productos/tiendas`, elimina duplicados y
  solo incluye tiendas con productos `Disponible = TRUE` y `Stock > 0`.
- Al seleccionar una tienda, la página consulta `GET /api/productos/tienda/:nombre`, limpia
  inmediatamente los productos de la tienda anterior y actualiza las cards sin recargar.
- Las categorías se obtienen del campo `Categoria` y se agrupan dinámicamente; no se
  muestran categorías sin productos disponibles.
- Cada card contiene exclusivamente el espacio reservado o imagen del repuesto, su nombre
  y su precio en bolívares. Las cards mantienen tres columnas en pantallas grandes y son
  responsivas.
- Las imágenes se resuelven por nombre y categoría desde
  `Frontend/assets/Imagenes productos/`, usando normalización de mayúsculas, tildes,
  espacios y extensión. Las imágenes originales no se renombraron ni modificaron.
- Estados implementados: carga de tiendas, carga de productos, selección pendiente, sin
  tiendas, tienda sin productos y error de comunicación.

---

## 4. Estado de integracion con la API (por pantalla)

### App movil (`Mobile/`)

| Pantalla | Uso de API |
|----------|-----------|
| Inicio `InicioScreen.tsx` | Mock (`CAR_MODELS`) |
| `VehiculosScreen.tsx` | **Real API** (GET /vehiculos + GET /colores) |
| `ReservasScreen.tsx` | **Real API** (POST /reservas, GET /colores, GET /vehiculos) |
| `InicioScreen_usuario_vehiculo.tsx` | Mock (`VEHICLE`, `NEARBY_STATIONS`, `HISTORY`) |
| `EstacionesScreen_usuario_vehiculo.tsx` | **Real API** + ubicacion |
| `TalleresScreen_usuario_vehiculo.tsx` | **Real API** + ubicacion |
| `EmergenciasScreen_usuario_vehiculo.tsx` | Mock |
| `Interfaz_Administrador_Inicio.tsx` | Mock (`OVERVIEW`, `MANAGEMENT_SECTIONS`, `RECENT_ACTIVITY`) |
| `Interfaz_Administrador_usuarios.tsx` | Mock (`INITIAL_USERS`) |
| Login (`AuthService`) | **Real API** (`POST /auth/login`) |
| Registro (`AuthService`) | **Real API** (`POST /auth/registro` con `nombre_usuario`, `correo` y `contrasena`); guarda el token en memoria |

### Frontend web (`Frontend/`)

> **Sept 2026**: los services ya **no caen a mocks**; si la API falla o devuelve lista vacia, se muestra una lista vacia (la UI no inventa datos).

| Pagina | Uso de API |
|--------|-----------|
| `PaginaInicio.tsx` | API `/vehiculos` (si falla, carrera vacia); 3 cards con imágenes/textos de detalle y videos `video dentro del auto2.mp4` + `carga electrica2.mp4` |
| `PaginaVehiculos.tsx` | Via `useVehiculos()` / `vehiculosService` |
| `PaginaReservas.tsx` | **Real API** (POST /reservas, GET /vehiculos, GET /colores) |
| `PaginaInicioCliente.tsx` | Mock |
| `PaginaEstaciones.tsx` | API `/estaciones-carga` (sin campos inventados; guardas para valores ausentes) |
| `PaginaTalleres.tsx` | API `/servicios-tecnicos` (estado abierto/cerrado derivado de `Estado`) |
| `PaginaEmergencias.tsx` | Mock |
| `PaginaPanel.tsx` | API (conteos reales; sin valores hardcodeados) |
| `PaginaUsuarios.tsx` | **Real API** (GET/POST/DELETE `/usuarios`) |
| Login / Registro (`authService`) | **Real API** (login via `POST /auth/login`, Google via `POST /auth/google`; registro via `POST /auth/registro`, que crea el usuario **siempre con rol Cliente**) |

---

## 5. Funcionalidades transversales

- **Autenticacion** (login/registro) con JWT; estado en contexto (`useAuth`). El web usa cookie httpOnly y el movil `Authorization: Bearer` desde un cliente axios comun. Tras **6 intentos fallidos de login** en 15 minutos, el backend responde `429` y el modal web muestra una alerta amplia con `"Demasiados intentos fallidos. Espera 15 minutos antes de volver a intentar."`; un login correcto reinicia el contador.
- **Google en web y Mobile**: el acceso conserva OAuth, Client ID y validacion existentes. En Mobile,
  el boton **Continuar con Google** aparece inmediatamente encima de **Iniciar sesion**, sin alterar
  el flujo de autenticacion.
- **Logout** (vuelve a flujo de invitado).
- **Saludo** con iniciales y rol del usuario logueado.
- **Navegacion por tabs/rol** (movil: react-navigation; web: navegacion por estado).
- **Geolocalizacion** (movil): permisos, coordenadas, distancia Haversine. Usado en Estaciones y Talleres.
- **Chatbot**: el FAB "Asistente Quantum" conserva su presencia transversal. Mobile usa
  `ChatbotService` contra `/api/chatbot/estado` y `/api/chatbot/stream` (con fallback a `/api/chatbot`),
  muestra historial, estados de carga/error, scroll automatico y respuestas extensas. El borde negro
  de 1px del FAB es exclusivamente visual; la infraestructura RAG sigue centralizada en Backend.

### Aspecto visual del rol invitado (web, sept 2026)

Ajustes de estilo de la pagina de invitado (sin cambiar logica): el fondo de pagina paso de blanco a un **gris medio** (y el navbar se oscurecio); los textos/titulos destacados, iconos de estadisticas y enlaces se muestran en **negro**; el footer tiene **fondo negro con letras blancas**; los banners "Reserva ahora" y "Experiencia real / Test Drive" son **negros a todo el ancho** (pegados al navbar arriba y al footer abajo); el catalogo de modelos destacados va sobre una **franja gris** a todo el ancho. Estos ajustes se concentran en `Frontend/src/styles/paginas.css`, `temas.css` y `componentes.css`. En nov 2026 se sumaron las cards con borde negro suave de 2px y radio de 24px, y el video de experiencia a ancho completo de viewport (detalle en el aviso del inicio de este archivo).

---

## 6. Pendientes funcionales (tablero de kanban)

> **Estado: TRABAJO PENDIENTE (a realizar durante los proximos dias).** Lista de funcionalidades que aun **no funcionan** (mock, roto o inexistente) en cada plataforma, organizada para el tablero. Al terminar una tarea, moverla aqui como **Hecho** y actualizar la tabla de la seccion 4.

### 6.1 App movil (`Mobile/`)

| # | Pantalla / area | Pendiente | Tipo |
|---|-----------------|-----------|------|
| M1 | Inicio (invitado) `InicioScreen.tsx` | Catalogo hardcodeado (`CAR_MODELS`) → consumir `GET /vehiculos` | Mock → API |
| M2 | Inicio cliente `InicioScreen_usuario_vehiculo.tsx` | Vehiculo propio, bateria, estaciones cercanas e historial de cargas mock (`VEHICLE`, `NEARBY_STATIONS`, `HISTORY`) | Mock → API |
| M3 | Emergencias `EmergenciasScreen_usuario_vehiculo.tsx` | SOS, contactos y servicio de salud 100% local (sin backend) | Sin backend |
| M4 | Panel admin `Interfaz_Administrador_Inicio.tsx` | Stats y gestion hardcodeados (`OVERVIEW`, `MANAGEMENT_SECTIONS`, `RECENT_ACTIVITY`) → conteos reales | Mock → API |
| M5 | Usuarios admin `Interfaz_Administrador_usuarios.tsx` | CRUD mock (`INITIAL_USERS`) → GET/POST/DELETE `/usuarios` (como en el web) | Mock → API |
| M6 | Registro (`AuthService.ts`) | El formulario pide `nombre_usuario` y el service lo envia a `POST /auth/registro` | **Hecho** |
| M7 | Chatbot `components/Chatbot.tsx` | Chatbot movil conectado al estado y streaming del Backend, con historial, carga, errores y scroll | **Hecho** |
| M8 | Reservas `ReservasScreen.tsx` | Reserva gratuita via API, codigo real de BD, QR visible y descarga PNG; sin textos de pago | **Hecho** |
| M9 | Global (todos los services) | Token en memoria e interceptor axios que agrega `Authorization: Bearer` | **Hecho** |
| M10 | Vehiculos / catalogo | Fotografias locales por modelo, detalle con galeria y carrusel responsive | **Hecho** |

### 6.2 Frontend web (`Frontend/`)

| # | Pagina / area | Pendiente | Tipo |
|---|---------------|-----------|------|
| W1 | `PaginaInicioCliente.tsx` | Panel de bateria (`VEHICULO.bateria`) e historial de cargas (`HISTORIAL`) hardcodeados; solo estaciones cercanas son API | Mock → API |
| W2 | `PaginaEmergencias.tsx` | Contactos de emergencia hardcodeados (`CONTACTOS`), SOS solo local | Sin backend |
| W3 | Chatbot `components/Chatbot.tsx` | Solo visual en todas las paginas/roles, sin API (RAG pendiente) | Sin backend |
| W4 | `PaginaEstaciones.tsx` y `PaginaTalleres.tsx` | Leaflet, ubicacion real, seleccion automatica por menor tiempo en auto (OSRM Table), recorrido por calles (Route), seleccion manual y manejo de errores | **Hecho** |
| W5 | `PaginaReservas.tsx` | Codigo real de `Reservas.Codigo_Reserva`, QR descargable y confirmacion visual | Hecho |
| W6 | `PaginaUsuarios.tsx` | Sin "suspender/reactivar" (la tabla `Usuarios` no tiene campo de estado) | Bloqueado por BD |
| W7 | Vehiculos / catalogo | Sin fotos reales (placeholder) | Mejora |
| W8 | Registro (`authService.ts` + `LoginModal.tsx`) | Consume `POST /auth/registro` (endpoint creado oct 2026; rol Cliente forzado). **No auto-loguea**: tras crear la cuenta muestra un mensaje de "Registro exitoso" (verde del sistema) y el usuario debe **iniciar sesion manualmente** con sus credenciales | **Hecho** |
| W9 | Listas (general) | Sin spinners de carga; las listas se pintan vacias hasta resolver | UX |

### 6.3 Tareas comunes (ambas plataformas)

| # | Tarea | Notas |
|---|-------|-------|
| C1 | **Mejora de CSS del frontend web y mobile** | Tarea explicita del tablero; usar la skill `ui-web-mobile` |
| C2 | Chatbot con IA (RAG + Gemini) | Capa visual ya existe en ambas; falta backend/IA. Ver roadmap paso 7 en `docs/Decisiones-tecnicas.md` |
| C3 | Fotos del catalogo de vehiculos | Requiere añadir `imagen_url` a `Vehiculos` (o tabla `Vehiculo_Imagenes`). Seguir **plan de Gestion de Imagenes** (`docs/Decisiones-tecnicas.md` §9 y `docs/Arquitectura.md` §7) |
| C4 | Estados de carga / vacio / error con spinner | Web y movil |
| C5 | Despliegue (Supabase → Render → Vercel) | Ver roadmap seccion 6 de `docs/Decisiones-tecnicas.md` |
| C7 | Rol Comerciante y productos | **Hecho en web**: rol, permisos, CRUD web, propiedad, RAG y mapa de tiendas implementados; Mobile mantiene su alcance actual |
| C6 | Grafana y predicción de reservas | Parcial. Grafana OSS y paneles web están integrados; el administrador puede descargar reportes PDFMake con tablas de PostgreSQL e interpretación. Siguen pendientes salud del backend, eventos de estaciones/talleres y regresión lineal. Ver [Plan de Grafana](Plan-Grafana.md) |

### 6.4 Estado vigente de Mobile — diciembre de 2026

- Inicio Usuario carga estaciones y talleres reales, los ordena por distancia y navega con
  selección automática hacia sus mapas y rutas OSRM.
- Talleres incorpora tiendas reales mediante `GET /api/productos/tiendas/mapa`, con marcadores
  diferenciados y rutas hacia tiendas o talleres.
- Se eliminó `Planifica tu próximo viaje` de Inicio Usuario.
- Repuestos y Asistencia Vial usan catálogos reales; sus gestiones usan selectores modales y CRUD
  protegido por propiedad en Backend.
- Se corrigió la normalización del rol Auxiliar Vial para evitar un navegador sin pantallas.
- El cierre de sesión está disponible globalmente en todas las pestañas autenticadas.
- **Grafana Mobile todavía no carga correctamente** desde el dispositivo; falta validar URL LAN,
  firewall, escucha del puerto 3000 y sesión autorizada.
- **La descarga del QR todavía no funciona de forma confirmada en Expo Go**, aunque la captura y
  guardado usan `react-native-view-shot` y `expo-media-library`.
- **Google Sign-In todavía no funciona en Mobile**; el login tradicional permanece separado.

La compilación TypeScript de Mobile y Backend y la exportación web de Expo pasan correctamente.
No se modificó el Frontend Web ni se agregaron dependencias nuevas en esta iteración.

### 6.5 Hecho (referencia)

> **Actualización visual de diciembre de 2026:** ver el detalle consolidado en
> [`Actualizacion-visual-diciembre-2026.md`](Actualizacion-visual-diciembre-2026.md). Incluye el
> alcance Tesla de Web, la conservación del sidebar, los divisores Mobile y el ajuste del mapa de
> Estaciones.

- Backend CRUD completo + JWT/bcrypt, migracion a PostgreSQL + pgvector con embeddings Gemini.
- Backend: `POST /api/auth/registro` (oct 2026) — crea el usuario con rol Cliente (busca el rol por nombre) y devuelve `{token, usuario}`.
- Mobile: Vehiculos, Reservas, Estaciones y Talleres con **API real**; stub de `react-native-maps` para web.
- Web: sin fallback a mocks (`services` devuelven `[]`), CRUD real de usuarios con token JWT, **registro via `/auth/registro`**, combobox de roles del admin cargado desde `/clientes`, panel con conteos reales, rediseño del rol invitado.
- Chatbot web y movil; Mobile consume la infraestructura RAG centralizada mediante streaming y
  seguridad de embeddings (allowlist/denylist, sin PII).
- Administradores vinculados a Google: el panel permite marcar “Vincular con Google”, seleccionar el rol Administrador y guardar el correo verificado. El acceso posterior por Google conserva el rol asignado.

### Actualización final — noviembre de 2026

- **Catálogo web dinámico de repuestos para Cliente y Comerciante**: la pestaña `Repuestos`
  consulta tiendas y productos reales mediante `/api/productos/tiendas` y
  `/api/productos/tienda/:nombre`, agrupa por categoría y muestra precio en Bs.
- Las cards dejaron de mostrar función, demanda, tienda e iconos auxiliares: ahora muestran
  únicamente imagen, nombre y precio. Las imágenes se resuelven desde las tres carpetas de
  `Frontend/assets/Imagenes productos/` mediante `utils/imagenesProductos.ts`.

### Estado vigente — diciembre de 2026

- **Talleres y Tiendas (Cliente, Comerciante y Auxiliar Vial):** la pestaña conserva los
  talleres, filtros, seleccion de marcadores y rutas en auto. Ademas consulta
  `GET /api/productos/tiendas/mapa` para agregar marcadores de tiendas con coordenadas
  reales de `Productos`. Las tiendas se agrupan por nombre y coordenadas para no repetir
  los productos de una misma ubicacion; usan icono de tienda y color distinto al taller.
- **Repuestos:** `Todas las tiendas` es la seleccion inicial y carga automaticamente las
  ofertas de todas las tiendas. El filtro individual sigue consultando una tienda concreta;
  al mostrar todas, las cards incluyen el nombre de la tienda. Las imagenes se asocian desde
  los assets locales y se conserva el placeholder cuando no existe una imagen.
- **Asistencia Vial:** el catalogo publico carga servicios reales desde
  `Asistencias_Viales`, permite filtrar por empresa y muestra servicio, precio en Bs.,
  telefono, enlace de WhatsApp e imagen local asociada al nombre del servicio. El CRUD del
  Auxiliar Vial permanece separado y limitado a sus propios registros. Las cards conservan
  un espacio de imagen responsivo y usan el icono oficial `FaWhatsapp` de `react-icons`.
- **Consistencia visual:** Repuestos y Asistencia Vial comparten la separacion vertical de
  20 px entre encabezado y selector; la linea divisoria del encabezado principal se oculta
  solo en Asistencia Vial.
- **Autenticación Google en Mobile**: Mobile reutiliza `POST /api/auth/google`, el mismo Client ID público configurado para la web y la misma emisión de JWT. El flujo respeta `View → ViewModel → Model`: `GoogleAuthViewModel` gestiona OAuth, `AuthService` intercambia el `id_token` y `AuthViewModel` guarda usuario/token y expone estados de carga y error.
- **Reserva movil gratuita y QR**: `ReservasScreen` mantiene el `class component` y reutiliza
  `POST /api/reservas`. `ReservaQr` genera el mismo contenido a partir de `Codigo_Reserva`; el
  resultado se presenta en un modal con scroll y se captura como PNG mediante
  `react-native-view-shot` para guardarlo con `expo-media-library`.
- **Presentación privada web**: cliente y administrador usan fondo blanco; las cards mantienen la franja verde, borde negro fino, cards verdes/celestes existentes y espacios reservados para imágenes donde corresponde.
