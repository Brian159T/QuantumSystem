# Base de Datos - QuantumApp

Motor actual: **PostgreSQL** — Base de datos: `QuantumSystemDB` (local, puerto 5432, owner `postgres`)

> **Estado de la migracion**: la base se migro de MySQL `quantumappdb` a PostgreSQL `QuantumSystemDB` de manera **local** (septiembre 2026) y el **backend ya consume esta base de datos** (driver `pg`, capa `src/DB/pg.ts`). Los campos vectoriales estan poblados con embeddings de Gemini (`pgvector`). Pendiente: subir a Supabase y conectar el backend en Render (ver seccion 6 de `docs/Decisiones-tecnicas.md`).

## Diagrama de relaciones

```
Roles (1) ──── (N) Usuarios
                          │
              ┌───────────┴───────────┐
              │                       │
      Usuarios_Reservas       Usuarios_Vehiculos
              │                       │
              ▼                       ▼
          Reservas               Vehiculos
              │                       │
              │  color (FK)           │  id_color (FK, N:1, color principal)
              ▼                       ▼
      Colores ◄────── Vehiculos_Colores (N:M, ON DELETE CASCADE) ────► Vehiculos
                          (id_vehiculo, id_color)
```

- **Varios colores por modelo**: un modelo se ofrece en varios colores via la tabla N:M `Vehiculos_Colores` (tambien permite que un color este en varios modelos). La columna `Vehiculos.id_color` es el color **principal**.
- Tablas `Estaciones_Carga` y `Servicios_Tecnicos` son independientes (sin FKs).

## Extension y campos vectoriales

- Se instalo la extension **`vector` (pgvector)** a nivel de sistema (binarios compilados para PostgreSQL 17 en Windows: `vector.dll`, `vector.control`, scripts SQL; se reinicio el servicio `postgresql-x64-17`).
- Activacion por base: `CREATE EXTENSION IF NOT EXISTS vector;`.
- Las tablas **Vehiculos, Servicios_Tecnicos y Estaciones_Carga** son las **unicas 3 con columna `"embedding" vector(768)`**, poblada con **embeddings semánticos de Google Gemini** (`gemini-embedding-001`, 768 dimensiones) calculados **solo con las columnas de la allowlist** (`COLUMNAS_POR_TABLA` en `Backend/src/embeddings/index.ts`). **`Usuarios` y `Reservas` ya no tienen columna de vector** (decisión de privacidad, sept/oct 2026): son las unicas tablas con datos personales y el chatbot del catalogo no las necesita. Se vaciaron (`SET "embedding" = NULL`) y despues se **eliminaron** con `DROP COLUMN`; las otras 3 se re-vectorizaron (22 vectores) porque el texto paso de "todas las columnas" a la allowlist. Ver la seccion "Plan de seguridad" de `docs/Decisiones-tecnicas.md`.
- **`Vehiculos` vectoriza sus colores**: la allowlist incluye `Colores_Disponibles` (columna derivada de la N:M, ver "Colores disponibles en `Vehiculos`"), asi que el `embedding` de cada vehiculo lleva sus colores y el chatbot los responde sin consultar `Vehiculos_Colores`.
- Para buscar por similitud: `ORDER BY "embedding" <=> '<vector>'::vector` (coseno). Para vectores rapidos se puede crear `CREATE INDEX ... USING hnsw ("embedding" vector_cosine_ops)`. **Nota:** ese indice HNSW esta documentado pero **aun no se ha creado** en `QuantumSystemDB`; con ~25 filas el seq scan es aceptable, pero hay que crearlo antes de que las tablas crezcan.
- **Que guarda y para que sirve la columna**: hay **un vector por fila** (1 peticion a Gemini por fila; cada vector se guarda en la fila que le corresponde, con `UPDATE ... WHERE pk = <fila>`). Cada vector es la representacion **semantica del contenido de las demas columnas de esa fila** (el texto `"columna:valor ..."` es lo que Gemini convierte en vector). Su unico objetivo es servir de **clave de busqueda semantica**: cuando llega una pregunta, se la vectoriza con el mismo modelo y `<=>` compara ese vector contra los guardados para hallar que filas "hablan del mismo tema"; el **vector de la pregunta es solo la llave de busqueda y nunca se le pasa a la IA** (a la IA se le entrega el texto de la fila encontrada, no el vector).
- **Modelo de IA del chatbot**: `gemini-2.5-flash-lite` en free tier, con paso previsto a `deepseek-flash` de pago. No afecta a los embeddings (siguen en `gemini-embedding-001`). Ver `docs/Decisiones-tecnicas.md`.
- **Tabla de rate limit**: `Rate_Limits ("key" TEXT PK, "count" INTEGER, "reset_at" BIGINT)` se crea automaticamente al iniciar el backend. Guarda los contadores compartidos de `express-rate-limit` para que varias instancias no reinicien el limite.

> **Actualización diciembre de 2026:** `Productos` también tiene `embedding vector(768)`
> preparado en la base de datos. Las tres tablas operativas del RAG siguen siendo
> `Vehiculos`, `Servicios_Tecnicos`, `Estaciones_Carga` y `Productos` ya están incluidas
> en la allowlist y el recuperador del backend.

## Como se reprodujo / vectorizacion

> Los scripts `QuantumSystemDB_postgres.sql` y `install_pgvector_pg17.{ps1,bat}` se eliminaron (eran herramientas puntuales de la migracion, no necesarias para el funcionamiento del backend). El esquema completo esta documentado en este archivo (seccion "Tablas") y la extension `vector` ya esta instalada en el sistema.

- **Vectorizador**: `Backend/scripts/vectorizar_datos.ts` — por cada fila arma el texto `"columna:valor ..."`, llama a la API de Gemini y guarda el vector en `"embedding"`. Lee la clave de `Backend/.env` (variable `API_KEY_GOOGLE_AI_STUDIO` o `GEMINI_API_KEY`). Si no hay clave el script falla con mensaje explicito (no genera vectores falsos). Conexion por `PGHOST/PGUSER/PGPASSWORD/PGDATABASE` (la contrasena se pasa por la variable `PGPASSWORD`).
  ```
  cd Backend/scripts && set PGPASSWORD=<clave_postgres> && npx ts-node vectorizar_datos.ts
  ```

### Carpeta `db_vectorial/` (experimento separado, NO usar)

`db_vectorial/` es un experimento en Python **ajeno a la app**: apunta a otra base de datos (`dbbrand`, usuario `b`), usa otros modelos (Ollama + CLIP) y vive en un **repo git separado**, no trackeado en este monorepo. **No forma parte de la app y nada del Backend lo importa.**

- **Texto**: `indexa_texto.py` lee `datos.csv`, vectoriza solo la columna `descripcion` y la guarda en `marcas_embeddings.embedding vector(1024)`, vía `POST http://127.0.0.1:11434/api/embed` al modelo Ollama `mxbai-embed-large:latest`.
- **Imagenes**: `indexa_imagenes.py` usa CLIP `openai/clip-vit-base-patch32` (`transformers` + `torch`), normaliza L2 y guarda en `marcas_embeddings.embedding_imagen vector(512)` con un `UPDATE` incremental.
- **Busqueda**: `buscar_texto.py` (`<=>` coseno y `<->` L2, `LIMIT 1`) y `buscar_imagen.py` (`<=>` con umbral de distancia `< 0.30` y `top_k=3`).

Problemas conocidos: credenciales **hardcodeadas** (`user: b`, `password: a`), `tabla.sql` crea una tabla `imagenes` e indexa `brand.marcas_embeddings` mientras los scripts usan `marcas_embeddings` sin esquema (objetos distintos), el unico indice HNSW del proyecto apunta a una tabla que nadie consulta, y `buscar_texto.py:189` llama a `umain()` dejando muerto `main()`.

**Comparacion completa con el metodo actual y motivo de la decision** (mantener Gemini) en `docs/Decisiones-tecnicas.md`, seccion "Vectorizacion: metodo actual vs metodo de la carpeta `db_vectorial`".

## Tablas

### Roles

Valores de rol actualmente definidos en `Roles.Nombre`: `Administrador`, `Cliente` y
`Comerciante`. El nuevo rol `Comerciante` ya fue añadido a `QuantumSystemDB`.

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_rol` | INT | PK, `GENERATED BY DEFAULT AS IDENTITY`, NOT NULL |
| `Nombre` | VARCHAR(50) | NOT NULL |

### Usuarios

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_usuario` | INT | PK, IDENTITY, NOT NULL |
| `nombre_usuario` | VARCHAR(50) | NOT NULL |
| `correo` | VARCHAR(70) | NOT NULL |
| `contrasena` | VARCHAR(255) | NOT NULL — hash bcrypt (salt 10) |
| `id_rol` | INT | FK → Roles(id_rol), NOT NULL |

### Colores

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_color` | INT | PK, IDENTITY, NOT NULL |
| `Color` | VARCHAR(20) | NOT NULL |

### Vehiculos

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_vehiculo` | INT | PK, IDENTITY, NOT NULL |
| `Velocidad_Maxima` | VARCHAR(70) | NOT NULL |
| `Autonomia` | VARCHAR(50) | NOT NULL |
| `Tipo` | VARCHAR(40) | NOT NULL |
| `Carga_Rapida` | VARCHAR(40) | NOT NULL |
| `Nombre_Modelo` | VARCHAR(50) | NOT NULL |
| `Capacidad_Bateria` | VARCHAR(50) | NOT NULL |
| `Tiempo_Carga_Normal` | VARCHAR(40) | NOT NULL |
| `Traccion` | VARCHAR(50) | NOT NULL |
| `Nro_Asientos` | VARCHAR(20) | NOT NULL |
| `id_color` | INT | FK → Colores(id_color), NOT NULL — **color principal** del modelo |
| `Precio_USD` | DECIMAL(10,2) | NOT NULL |
| `Colores_Disponibles` | TEXT | **derivada** (trigger): todos los colores del modelo (`'Azul, Rojo'`) desde la N:M, o el principal si no hay N:M |
| `embedding` | vector(768) | embeddings Gemini de la fila (texto de la allowlist de columnas, **incluye `Colores_Disponibles`**) |

### Productos

> **Estado consolidado:** el detalle de propietarios, datos de prueba de Tienda A/B/C,
> coordenadas de Cochabamba, categorías permitidas y regeneración de embeddings está en
> `docs/Productos-comerciante.md`.

Tabla para el catálogo de productos administrado por comerciantes. Fue creada con
`pgvector` para poder incorporarla posteriormente al RAG del chatbot.

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_Productos` | INT | PK, `GENERATED BY DEFAULT AS IDENTITY`, NOT NULL |
| `Nombre_Tienda` | VARCHAR(100) | NOT NULL |
| `Nombre_Producto` | VARCHAR(150) | NOT NULL |
| `Categoria` | VARCHAR(80) | NOT NULL, una de: `Exclusivos de vehículos eléctricos`, `Carrocería e iluminación`, `Accesorios de carga` |
| `Precio_Producto_(BS)` | NUMERIC(12,2) | NOT NULL, `>= 0` |
| `Stock` | INTEGER | NOT NULL, DEFAULT `0`, `>= 0` |
| `Disponible` | BOOLEAN | NOT NULL, DEFAULT `TRUE` |
| `Latitud` | DOUBLE PRECISION | opcional, entre `-90` y `90` |
| `Longitud` | DOUBLE PRECISION | opcional, entre `-180` y `180` |
| `id_usuario` | INT | FK → `Usuarios(id_usuario)`, opcional para conservar filas antiguas sin propietario |
| `embedding` | vector(768) | reservado para embeddings Gemini |

La función `actualizar_disponibilidad_producto()` y el trigger
`trg_actualizar_disponibilidad_producto` fuerzan `Disponible = FALSE` cuando `Stock = 0`.
La interfaz puede mostrar `FALSE` como “No” y `TRUE` como “Sí”. Para mapas se deben
usar directamente `Latitud` y `Longitud`; las coordenadas no sustituyen una consulta
estructurada por ubicación.

> **Estado de integración:** la tabla tiene CRUD REST para comerciantes, propiedad por
> `id_usuario`, validaciones de servidor y vectorización mediante la allowlist. Las
> filas antiguas sin propietario se conservan, pero no aparecen en la gestión de ningún
> comerciante. El mapa de tiendas todavía debe conectarse a la interfaz cuando se
> implemente esa vista.

### Asistencias_Viales

Tabla de servicios de asistencia vial administrados por usuarios con rol `Auxiliares Viales`.

### Estado vigente del catalogo y mapas — diciembre de 2026

La tabla `Productos` ya se utiliza para el mapa web mediante
`GET /api/productos/tiendas/mapa`. La consulta considera unicamente filas con
`Disponible = TRUE`, `Stock > 0` y coordenadas no nulas, y agrupa por
`Nombre_Tienda`, `Latitud` y `Longitud`. Devuelve la cantidad de ofertas disponibles
por ubicacion; no agrega columnas ni altera el esquema.

Las imagenes de repuestos y de servicios viales son assets del Frontend, no datos binarios
ni columnas nuevas de PostgreSQL. Las imagenes de Asistencia Vial se encuentran en
`Frontend/assets/Asistencia Vial/` y se asocian por nombre normalizado al campo `Servicio`.

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_asistencia_vial` | INT | PK, `GENERATED BY DEFAULT AS IDENTITY`, NOT NULL |
| `Nombre_Empresa` | VARCHAR(150) | NOT NULL |
| `Servicio` | VARCHAR(200) | NOT NULL; limitado a los servicios definidos por el backend |
| `Precio_Bs` | NUMERIC(12,2) | NOT NULL, `>= 0` |
| `Nro_de_celular` | VARCHAR(25) | NOT NULL |
| `id_usuario` | INT | FK -> `Usuarios(id_usuario)` |
| `embedding` | vector(768) | embedding Gemini de la fila |

El backend filtra todas las operaciones por `id_usuario` autenticado, por lo que cada
auxiliar vial solo puede listar, crear, actualizar y eliminar sus propios servicios.

### Vehiculos_Colores (N:M)

Relacion muchos-a-muchos entre Vehiculos y Colores: **un modelo se ofrece en varios colores** y un color aparece en varios modelos. **`ON DELETE CASCADE`** en ambas FKs.

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_vehiculo` | INT | PK compuesto, FK → Vehiculos(id_vehiculo), NOT NULL, CASCADE |
| `id_color` | INT | PK compuesto, FK → Colores(id_color), NOT NULL, CASCADE |

> Con endpoints: modulo `Vehiculos_Colores` en el backend (`/api/vehiculos-colores`, ver `docs/Api.md`). El `GET /api/vehiculos` devuelve un array `colores` por vehiculo (JOIN con `Colores`); si no hay filas N:M, devuelve el color principal (`id_color`) como unico elemento, igual que `Colores_Disponibles`.

### Colores disponibles en `Vehiculos` (columna derivada)

`Vehiculos."Colores_Disponibles"` (TEXT) es una **columna derivada** que guarda el texto con todos los colores del modelo (`'Azul, Rojo'`), tomado de la N:M `Vehiculos_Colores` y, si el modelo no tiene filas ahi, de su color principal (`id_color`). Existe para que el **chatbot** responda "que colores tiene cada modelo": es una de las columnas de la allowlist (`COLUMNAS_POR_TABLA.Vehiculos` en `Backend/src/embeddings/index.ts`), asi que entra al `embedding` y al contexto del RAG (`Backend/src/rag/index.ts`).

Se mantiene sincronizada con un trigger:

- `fn_vehiculos_colores_disponibles()` recalcula el texto del vehiculo afectado.
- `trg_vc_colores` (en `Vehiculos_Colores`, `AFTER INSERT/UPDATE/DELETE`) y `trg_vehiculo_color_principal` (en `Vehiculos`, `AFTER UPDATE OF "id_color"`) disparan la funcion.

> **Importante:** el trigger actualiza el **texto**, pero **no re-vectoriza**. Si cambian los colores por `/api/vehiculos-colores`, el `embedding` de ese vehiculo queda desactualizado hasta re-vectorizarlo (`UPDATE "Vehiculos" SET "embedding" = NULL WHERE "id_vehiculo" = <id>;` y correr `Backend/scripts/vectorizar_datos.ts`).

### Reservas

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_reserva` | INT | PK, IDENTITY, NOT NULL |
| `Fecha_Reserva` | DATE | NOT NULL, DEFAULT `CURRENT_DATE` |
| `Estado` | VARCHAR(50) | NOT NULL |
| `nombres` | VARCHAR(50) | NOT NULL |
| `apellidos` | VARCHAR(50) | NOT NULL |
| `cedula_identidad` | VARCHAR(20) | NOT NULL |
| `modelo` | VARCHAR(50) | NOT NULL |
| `color` | INT | FK → Colores(id_color) |
| `Codigo_Reserva` | VARCHAR(6) | NOT NULL, UNIQUE — generado automáticamente (A-Z/0-9, sin repetirse) |
| `Fecha_expiracion` | DATE | NOT NULL, DEFAULT `(CURRENT_DATE + INTERVAL '7 days')::date` |

**Automatización (nov 2026):**
- `generar_codigo_reserva()`: genera un código alfanumérico de 6 caracteres único en `Reservas` (reintenta si colisiona).
- `fn_reservas_autocompletar()` + trigger `trg_reservas_autocompletar` (`BEFORE INSERT`): si faltan, asigna `Fecha_Reserva` = hoy, `Fecha_expiracion` = `Fecha_Reserva` + 7 días y `Codigo_Reserva` único.
- `fn_reservas_estado_vencido()` + trigger `trg_reservas_estado_vencido` (`BEFORE INSERT OR UPDATE`): si `Fecha_expiracion < CURRENT_DATE` y el estado no es `Cancelada`/`Completada`, fuerza `Estado = 'Vencido'`.
- `vencer_reservas()`: `UPDATE` que marca como `Vencido` las reservas expiradas (excluye `Vencido`, `Cancelada`, `Completada`). **Se ejecuta al iniciar el backend** (`Backend/src/index.ts`) para cubrir el paso del tiempo entre arranques.
- `pg_cron` **no está disponible** en PostgreSQL 17 de Windows (no existe `pg_cron.control` en la instalación local), por eso no se programa en BD; en local la verificación queda en el arranque del backend (alternativas: Programador de tareas/cron del sistema llamando `SELECT vencer_reservas();` o un cron en Node). Al migrar a Supabase se puede habilitar `pg_cron` desde el dashboard.

### Usuarios_Reservas (N:M)

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_usuario` | INT | PK compuesto, FK → Usuarios(id_usuario), NOT NULL |
| `id_reserva` | INT | PK compuesto, FK → Reservas(id_reserva), NOT NULL |

### Usuarios_Vehiculos (N:M)

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_usuario` | INT | PK compuesto, FK → Usuarios(id_usuario), NOT NULL |
| `id_vehiculo` | INT | PK compuesto, FK → Vehiculos(id_vehiculo), NOT NULL |

### Servicios_Tecnicos

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_servicio` | INT | PK, IDENTITY, NOT NULL |
| `direccion` | VARCHAR(100) | NOT NULL |
| `latitud` | DOUBLE PRECISION | NOT NULL |
| `longitud` | DOUBLE PRECISION | NOT NULL |
| `horarios` | VARCHAR(200) | NOT NULL — se amplio respecto a MySQL (50) porque los textos superaban el limite |
| `telefono` | VARCHAR(30) | — |
| `Estado` | VARCHAR(30) | — |
| `embedding` | vector(768) | embeddings Gemini de la fila (texto de la allowlist de columnas) |

### Estaciones_Carga

| Columna | Tipo | Restricciones |
|---------|------|---------------|
| `id_estacion` | INT | PK, IDENTITY, NOT NULL |
| `direccion` | VARCHAR(100) | NOT NULL |
| `latitud` | DOUBLE PRECISION | NOT NULL |
| `longitud` | DOUBLE PRECISION | NOT NULL |
| `horarios` | VARCHAR(200) | NOT NULL |
| `telefono` | VARCHAR(30) | — |
| `Estado` | VARCHAR(30) | — |
| `embedding` | vector(768) | embeddings Gemini de la fila (texto de la allowlist de columnas) |

> `Usuarios` (2) y `Reservas` (3) **ya no tienen columna `embedding`**: se elimino con `ALTER TABLE "Usuarios" DROP COLUMN "embedding"` y `ALTER TABLE "Reservas" DROP COLUMN "embedding"` (oct 2026). Son las unicas tablas con datos personales y el chatbot del catalogo no las necesita. Actualmente el RAG indexa `Vehiculos`, `Servicios_Tecnicos`, `Estaciones_Carga` y `Productos` (solo productos disponibles con stock).

## Datos cargados en `QuantumSystemDB`

Verificado al ejecutar el script (septiembre 2026): 34 registros en total.

| Tabla | Registros |
|-------|-----------|
| `Roles` | 2 (Administrador, Cliente) |
| `Colores` | 7 |
| `Usuarios` | 2 |
| `Vehiculos` | 6 |
| `Vehiculos_Colores` | 2 (modelo TROOPER: Rojo y Azul) |
| `Reservas` | 1 |
| `Servicios_Tecnicos` | 11 |
| `Estaciones_Carga` | 5 |
| `Productos` | tabla creada; registros por confirmar |
| `Usuarios_Reservas` | 0 |
| `Usuarios_Vehiculos` | 0 |

> Los `embedding` de las **22 filas** de las 3 tablas con campo vectorial estan poblados (vectorizacion con Gemini ejecutada y verificada en oct 2026). Antes eran 25: los 3 vectores de `Usuarios` (2) y `Reservas` (2 filas) se eliminaron junto con su columna.

## Notas de la migracion MySQL -> Postgres

- **Las relaciones (FKs) son las mismas que en la antigua base MySQL `quantumappdb`**: la migracion preservo el esquema de relaciones sin cambios. Verificado contra la base real `QuantumSystemDB` (FKs existentes: `Usuarios.id_rol -> Roles`, `Reservas.color -> Colores`, `Vehiculos.id_color -> Colores`, `Vehiculos_Colores` N:M con `ON DELETE CASCADE` en ambas FKs, `Usuarios_Reservas` y `Usuarios_Vehiculos` N:M; `Estaciones_Carga` y `Servicios_Tecnicos` siguen sin FKs).

---

- Los IDs se cargaron explicitos y se sincronizaron las secuencias con `setval(pg_get_serial_sequence('"Tabla"', 'id_campo'), ...)` — es obligatorio pasar el nombre de tabla **entre comillas dentro de la cadena** (`'"Tabla"'`) por los nombres mixtos; si no, PG lo resuelve en minusculas y falla.
- PostgreSQL es estricto con `VARCHAR(n)`: textos mas largos que el limite (caso de `horarios`) abortan la transaccion. Se ampliaron `horarios` (200), `direccion` (100) y `telefono` (30) en `Servicios_Tecnicos` y `Estaciones_Carga`.

## Flujo de vectorizacion (metodo estandar, actual)

> Verificado en oct 2026 tras aplicar la allowlist y eliminar las columnas de las 2 tablas con PII: hay **22 vectores** (Vehiculos 6 + Servicios_Tecnicos 11 + Estaciones_Carga 5) y **0 columnas de vector** en `Usuarios`/`Reservas`.

Desde que existe `Backend/src/embeddings/`, **el propio backend vectoriza en tiempo real**: cada POST/PUT de `Vehiculos`, `Servicios_Tecnicos` y `Estaciones_Carga` calcula el embedding de la fila (Gemini; sin clave no genera vector) y lo guarda en la columna `embedding` al mismo tiempo que inserta/actualiza. `Usuarios` y `Reservas` **quedaron fuera** (decisión de privacidad, implementada oct 2026): sus controladores ya no importan el servicio de embeddings. El script de abajo queda como **respaldo/reproceso** para filas que quedaron con `embedding` en NULL.

El script `Backend/scripts/vectorizar_datos.ts` es el **orquestador** entre la base y Gemini. El servicio de Gemini solo transforma texto en vector; **no lee ni guarda en la base de datos** — eso lo hace el script. Pasos:

1. Se conecta a `QuantumSystemDB` (usa `PGPASSWORD` y demas variables `PG*`).
2. Recorre las tablas de la allowlist (`Vehiculos`, `Servicios_Tecnicos`, `Estaciones_Carga` y `Productos`) y lee **solo las filas cuyo `embedding` es `NULL`** (`WHERE "embedding" IS NULL`); las ya vectorizadas se omiten.
3. Arma el texto de cada fila con **las columnas de `COLUMNAS_POR_TABLA`** (las mismas que usan los POST/PUT), con el formato `"columna:valor columna:valor ..."` (p. ej. `Nombre_Modelo:KAIYI EQUTE Tipo:Auto Autonomia:300 km ...`); si supera 8000 caracteres lo recorta.
4. Valida el texto contra la **denylist** (correo, bloque de 7-14 digitos, claves). Si coincide, **no llama a Gemini** y cuenta la fila como bloqueada.
5. Envia ese texto a **Gemini** (`POST .../models/gemini-embedding-001:embedContent`, clave en el header `x-goog-api-key`, con `outputDimensionality: 768`).
6. **Gemini lo transforma en un vector** de 768 numeros y lo devuelve en la respuesta.
7. El script **recibe ese vector** y lo **guarda** en el campo `embedding` de la fila correspondiente (`UPDATE ... SET "embedding" = $1::vector WHERE "id" = $2`).
8. Repite por cada fila de cada tabla (con un retardo de 120 ms para el free tier).

> Omite las filas ya vectorizadas (`embedding IS NULL`), asi que es **incremental**: tras agregar un vehiculo, taller, estacion o producto basta con reejecutar `npx ts-node scripts/vectorizar_datos.ts` (desde `Backend/`) y solo procesara la fila nueva. Para **recalcular** todos los vectores habria que borrar los `embedding` antes. Es determinista si se usa el mismo modelo. Sin clave (`API_KEY_GOOGLE_AI_STUDIO` en `Backend/.env`) el script **falla con mensaje explicito**: no genera vectores falsos. Antes existia un fallback de feature hashing que se elimino, ver la nota de `docs/Decisiones-tecnicas.md`.

## Flujo del chatbot (RAG, pendiente de implementar)

Mas adelante el backend hara algo **parecido pero al reves** para responder preguntas del usuario:

1. El usuario escribe una pregunta en el frontend (chatbot).
2. El backend **vectoriza la pregunta** con el **mismo modelo** de embeddings (`gemini-embedding-001`).
3. Busca en Postgres las filas mas parecidas: `SELECT ... FROM "<Tabla>" ORDER BY "embedding" <=> '<vector_pregunta>'::vector LIMIT k` (operador coseno de pgvector; opcional: indice HNSW). El vector de la pregunta solo sirve de **llave de busqueda**: se compara contra los vectores guardados por fila en `embedding`. **La busqueda debe cubrir `Vehiculos`, `Servicios_Tecnicos` y `Estaciones_Carga`, y solo esas**: `Usuarios` y `Reservas` quedan fuera por privacidad.
4. Toma esas filas y extrae **su texto** (`"columna:valor ..."`); ese texto (no el vector) es el **contexto** que se le pasa al modelo de texto junto con la pregunta. **Aplica el umbral de similitud y `top_k`** (patron tomado de `db_vectorial/buscar_imagen.py:92-97`, que usa distancia coseno `< 0.30` y `top_k=3`): sin umbral, el modelo recibe filas irrelevantes y alucina.
5. El modelo responde basandose en ese contexto y el backend entrega la respuesta **al frontend** (ida y vuelta: BD → IA → frontend). El vector guardado en BD permite **encontrar** que filas son relevantes, pero la IA solo ve texto.
6. **Modelo de generacion**: `gemini-2.5-flash-lite` en free tier, con paso previsto a `deepseek-flash` de pago. El embedder **no cambia** (sigue siendo `gemini-embedding-001`); el nombre del modelo de texto va en variable de entorno para poder migrar sin tocar codigo. Ver `docs/Decisiones-tecnicas.md`, seccion "Modelo de IA del chatbot: decision y plan de migracion".

---

## Migracion del backend a PostgreSQL (hecha)

El backend se migro de MySQL a PostgreSQL **conservando la arquitectura de capa DB por inyeccion** (septiembre 2026):

1. **Nueva capa `Backend/src/DB/pg.ts`** con la **misma interfaz** que tenia `src/DB/mysql.ts` (`todos`, `uno`, `agregar`, `actualizar`, `eliminar`, `query`, `ejecutar`), pero usando el driver `pg` (pool):
   - Identificadores con nombres mixtos entre **comillas dobles** (`FROM "Vehiculos"`, `"Nombre_Modelo"`).
   - Parametros `?` → `$1, $2...`; los `??` de las queries en crudo se convierten en identificadores entre comillas.
   - `INSERT ... ON CONFLICT DO NOTHING` (equivalente al upsert `ON DUPLICATE KEY UPDATE` de MySQL) y se ignoran los valores `undefined` al construir inserts/updates.
   - El tipo `DATE` se devuelve como texto `YYYY-MM-DD` (igual que devolvia MySQL).
2. **`Backend/src/config.ts`** ahora expone `config.pg` (host, user, password, database, port), leido de `PGHOST`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGPORT`.
3. **`Backend/.env`** se actualizo con la conexion local: `PGHOST=localhost`, `PGUSER=postgres`, `PGPASSWORD=123456`, `PGDATABASE=QuantumSystemDB`, `PGPORT=5432`.
4. **Se elimino** `Backend/src/DB/mysql.ts` (quedo sin uso) y se agrego `@types/pg` al backend.
5. **SQL en crudo ajustado a Postgres**: el JOIN de login (`auth/controlador.ts`) y las queries de colores de vehiculos (`Vehiculos/controlador.ts`) ahora citan los identificadores mixtos.
6. **`modulos/Clientes`** ahora apunta a la tabla `"Roles"` (PK `id_rol`) y sus firmas `uno`/`eliminar`/`agregar` quedaron consistentes con el resto de modulos (antes llamaban mal a la capa DB y a la tabla `roles`).

El sobre de respuesta, los modulos, las rutas y el flujo de peticiones **no cambiaron** (misma arquitectura).

## Mejoras propuestas sobre los campos vectoriales (pendiente de decidir)

> **Estado: ideas anotadas, NADA implementado.** Ver el detalle completo en `docs/Decisiones-tecnicas.md`, subseccion 6 **"Mejoras propuestas (pendiente de decidir)"**. Resumen:

1. ~~**Allowlist de columnas al vectorizar (riesgo de privacidad actual).**~~ **RESUELTO (oct 2026):** `Usuarios` y `Reservas` ya no se vectorizan, y `Vehiculos`, `Servicios_Tecnicos` y `Estaciones_Carga` usan allowlist explicita de columnas + denylist por regex. Ver `docs/Decisiones-tecnicas.md`, seccion "Plan de seguridad: dejar de enviar datos personales a Gemini".
2. **Vectorizar imagenes del catalogo.** Requiere una tabla nueva (p. ej. `Vehiculo_Imagenes (id_vehiculo FK, ruta, mime_type, embedding vector(N))`; el binario en disco y luego Supabase Storage, nunca bytes en Postgres) y un script `Backend/scripts/vectorizar_imagenes.ts`. Modelo recomendado: **`gemini-embedding-2`** (multimodal, imagen y texto en el mismo espacio vectorial, 128-3072 dims, free tier). Se descarta `multimodalembedding@001` por ser exclusivo de Vertex AI. La carpeta `db_vectorial` ya tiene una prueba de concepto funcional con **CLIP** (512 dims, imagen -> imagen), que sirve de referencia pero obliga a buscar solo imagen -> imagen.
3. **Ojo con mezclar modelos:** si las imagenes van con `gemini-embedding-2` y el texto se queda en `gemini-embedding-001`, los vectores **no son comparables** entre modalidades. Habria que re-vectorizar todas las tablas con `gemini-embedding-2` a 768 dims (recomendado) o separar en columnas distintas y solo buscar imagen -> imagen.
4. **Terminos de Google:** en el **free tier** Google si puede usar lo enviado para mejorar sus productos y hay revision humana; en el **paid tier** no. Ver los terminos vigentes en <https://ai.google.dev/gemini-api/terms>.
5. **Indice HNSW pendiente de crear** en las columnas `embedding` de `QuantumSystemDB`. Con ~25 filas el seq scan es aceptable, pero hay que crearlo antes de que las tablas crezcan.
6. **Fallback silencioso corregido:** si falta la clave de Gemini, `Backend/src/embeddings/index.ts` devuelve `null` con warning y no escribe vectores; el script `vectorizar_datos.ts` falla con mensaje claro. No reintroducir feature hashing.

## Pendiente (nube)

Queda por hacer (ver seccion 6 de `docs/Decisiones-tecnicas.md`):

1. Subir la base a Supabase (plan Free).
2. Cambiar las credenciales del `.env` del backend a las de Supabase y desplegar el backend en Render.
3. Chatbot RAG: busqueda vectorial (`<=>`) + respuesta con Gemini.
