# Rol Comerciante y Gestión de Repuestos

Estado implementado en diciembre de 2026 para el frontend web y el backend. La aplicación móvil no fue modificada.

## Roles y usuarios de prueba

`Roles.Nombre` contempla `Administrador`, `Cliente` y `Comerciante`.

El rol `Comerciante` conserva las funcionalidades de Cliente y añade la sección web `Gestión de Repuestos`. No hereda permisos administrativos. El registro público continúa creando usuarios con rol `Cliente`; la asignación de `Comerciante` se reserva al administrador o a una carga controlada en la base de datos.

Usuarios de prueba documentados:

| Usuario | Correo | Rol | Contraseña de prueba |
|---|---|---|---|
| Marvin | `marvin1@gmail.com` | Comerciante | `54321` |
| Jamin | `jamin@gmail.com` | Comerciante | `54321` |
| Karina | `karina.comerciante@gmail.com` | Comerciante | `54321` |

Las contraseñas se almacenan como hashes bcrypt. `54321` se usa únicamente para pruebas cargadas directamente en SQL; el endpoint normal de usuarios exige una contraseña de al menos 8 caracteres.

## Tabla `Productos`

La tabla usa `id_Productos` como clave primaria y `id_usuario` como propietario opcional con FK a `Usuarios(id_usuario)`. Sus campos principales son:

- `Nombre_Tienda VARCHAR(100)`
- `Nombre_Producto VARCHAR(150)`
- `Categoria VARCHAR(80)`
- `Precio_Producto_(BS) NUMERIC(12,2)`
- `Stock INTEGER`
- `Disponible BOOLEAN`
- `Latitud DOUBLE PRECISION`
- `Longitud DOUBLE PRECISION`
- `id_usuario INTEGER`
- `embedding vector(768)`

`Categoria` solo acepta estos tres valores:

1. `Exclusivos de vehículos eléctricos`
2. `Carrocería e iluminación`
3. `Accesorios de carga`

La base de datos y el backend validan la lista. Si `Stock = 0`, el trigger y el backend fuerzan `Disponible = FALSE`. El GET público devuelve únicamente productos disponibles con stock; la gestión privada filtra siempre por el `id_usuario` autenticado.

## Gestión web

Archivos principales:

- `Frontend/src/pages/comerciante/PaginaGestionRepuestos.tsx`: formulario, combobox de categorías, listado, edición, eliminación y notificaciones.
- `Frontend/src/services/productosService.ts`: comunicación con la API.
- `Frontend/src/types/Producto.ts`: tipos y unión de categorías.
- `Frontend/src/pages/cliente/PaginaRepuestos.tsx`: catálogo público dinámico por tienda y categoría para Cliente y Comerciante.
- `Frontend/src/utils/imagenesProductos.ts`: índice y normalización para asociar imágenes por nombre/categoría.
- `Frontend/src/routes/config.ts`: navegación del comerciante.
- `Frontend/src/routes/AppNavigator.tsx`: protección y renderizado de la sección.
- `Frontend/src/styles/paginas.css` y `Frontend/src/styles/diseno-privado.css`: estilos del formulario, gestión y cards del catálogo.

## API y seguridad

- `GET /api/productos`: catálogo público; solo productos disponibles con stock.
- `GET /api/productos/tiendas`: devuelve nombres únicos de tiendas con productos disponibles y stock.
- `GET /api/productos/tienda/:nombre`: devuelve los productos disponibles con stock de una tienda; compara el nombre de forma parametrizada y recorta espacios exteriores.
- `GET /api/productos/mis-productos`: productos del comerciante autenticado.
- `POST /api/productos`: crea un producto propio.
- `PUT /api/productos/:id`: modifica únicamente un producto propio.
- `DELETE /api/productos/:id`: elimina únicamente un producto propio.

Las mutaciones requieren JWT y rol `Comerciante`. El propietario nunca se toma del body: se obtiene de la sesión autenticada. Un cliente no puede ejecutar estas operaciones aunque invoque la API manualmente.

## Catálogo público dinámico

`PaginaRepuestos` usa el mismo servicio HTTP del módulo de productos y está disponible para
los roles `Cliente` y `Comerciante`. Primero carga las tiendas desde la base de datos; al
seleccionar una, consulta sus productos y los agrupa por el valor real de `Categoria`.
Únicamente se muestran filas con `Disponible = TRUE` y `Stock > 0`.

Las cards públicas muestran solo imagen, nombre y precio en Bs. Las imágenes no se guardan
en PostgreSQL: se importan desde estas carpetas versionadas del frontend:

- `Frontend/assets/Imagenes productos/Repuestos electricos/`
- `Frontend/assets/Imagenes productos/Repuestos de carroceria e iluminacion/`
- `Frontend/assets/Imagenes productos/Accesorios de carga/`

`imagenesProductos.ts` compara nombres y categorías normalizados, pero conserva la ruta y el
nombre original de cada archivo. Las diferencias conocidas de nomenclatura se resuelven con
alias de comparación; si una imagen falta, la card mantiene el espacio reservado sin mostrar
una imagen rota.

## Estado Mobile — diciembre de 2026

Mobile consume los mismos endpoints protegidos del modulo:

- `GET /api/productos/mis-productos`
- `POST /api/productos`
- `PUT /api/productos/:id`
- `DELETE /api/productos/:id`

La pantalla movil usa un selector modal de repuestos con las opciones preestablecidas de la web,
conserva la seleccion al editar y deja que el Backend valide el rol Comerciante y la propiedad
por `id_usuario`. No se modifico el Backend para esta adaptacion.

El catalogo publico movil carga tiendas y productos reales, resuelve imagenes desde
`Mobile/assets/Imagenes productos/` con normalizacion de nombres y agrupa las cards por categoria.

## Tiendas y coordenadas de prueba

Los productos de prueba se distribuyen sin repetir la misma lista en las tres tiendas:

| Tienda | Propietario | Coordenadas aproximadas en Cochabamba |
|---|---|---|
| Tienda A | Marvin | `-17.3936, -66.1570` |
| Tienda B | Jamin | `-17.4004, -66.1538` |
| Tienda C | Karina | `-17.3898, -66.1579` |

Las coordenadas son ubicaciones céntricas aproximadas para pruebas del mapa, no direcciones comerciales exactas. Cada producto de una tienda comparte sus coordenadas.

## Embeddings y chatbot

`Productos` está incluida en `COLUMNAS_POR_TABLA` y se vectoriza con `gemini-embedding-001` en 768 dimensiones. El texto del embedding incluye:

`Nombre_Tienda`, `Nombre_Producto`, `Categoria`, `Precio_Producto_(BS)`, `Stock` y `Disponible`.

La latitud y longitud se mantienen como datos estructurados para mapas y no se usan como mecanismo de localización semántica precisa. Las filas insertadas directamente por SQL quedan con `embedding = NULL` hasta ejecutar:

```powershell
cd Backend
npx ts-node scripts/vectorizar_datos.ts
```

La clave debe estar en `Backend/.env` con `API_KEY_GOOGLE_AI_STUDIO` o `GEMINI_API_KEY`. No se documenta ni se versiona el valor de la clave.

La clave se crea o administra en [Google AI Studio - API Keys](https://aistudio.google.com/app/apikey).

## Migraciones

- `Backend/scripts/migracion_productos_comerciante.sql`: rol Comerciante, relación de propiedad e índice de `id_usuario`.
- `Backend/scripts/migracion_categorias_productos.sql`: categoría obligatoria, valor por defecto, restricción de los tres valores y reinicio de embeddings para regenerarlos con la categoría.
