# DESIGN.md — Retail-X | Sistema de ventas y gestión

## 1. Objetivo y alcance
Rediseñar la interfaz web existente tomando como referencia visual el dashboard Retail-X proporcionado. El resultado debe ser moderno, profesional, compacto y legible, con navegación lateral oscura y tarjetas claras de diferentes tamaños organizadas mediante Bento Grid. No reproducir el marco de la tablet ni el fondo azul exterior de la fotografía: únicamente la interfaz que aparece dentro de la pantalla.

Antes de modificar código, revisar la arquitectura, componentes, estilos, rutas y permisos existentes. Reutilizar la tecnología y librerías del proyecto. No modificar backend, base de datos, contratos API, autenticación, reglas de negocio, permisos ni funcionamiento de formularios, filtros o acciones. Mantener los módulos y datos reales de cada rol. No introducir funcionalidades, métricas o datos ficticios para imitar la referencia. Conservar el nombre y logotipo propios del sistema.

## 2. Paleta y tokens visuales
Los siguientes valores son aproximaciones de la referencia, elegidos para una implementación coherente; no son especificaciones originales de Retail-X.

| Elemento | Color |
|---|---|
| Fondo general | `#F0F0F0` |
| Fondo de tarjetas y cabecera | `#FFFFFF` |
| Sidebar | `#172B36` |
| Sidebar activo | `#40545F` |
| Sidebar hover | `#304550` |
| Texto principal | `#15191D` |
| Texto secundario | `#667078` |
| Texto sidebar | `#E8EFF3` |
| Azul principal | `#2785E8` |
| Azul claro | `#60AEF8` |
| Verde stock disponible | `#32C653` |
| Violeta stock bajo | `#8170F4` |
| Rojo sin stock | `#F34B45` |
| Gris neutro | `#E5E7E9` |
| Bordes | `#E9EBED` |

```css
:root {
  --bg: #F0F0F0;
  --surface: #FFFFFF;
  --sidebar: #172B36;
  --sidebar-active: #40545F;
  --sidebar-hover: #304550;
  --text: #15191D;
  --muted: #667078;
  --primary: #2785E8;
  --border: #E9EBED;
  --radius: 16px;
  --gap: 16px;
  --shadow: 0 2px 10px rgba(23,43,54,.035);
}
```
Adaptar los nombres de variables al sistema de estilos existente y limitar su alcance para evitar colisiones.

## 3. Distribución general
- Fondo gris claro uniforme en toda el área de trabajo.
- Sidebar a la izquierda, ancho aproximado de 220–240 px, separado del borde exterior por 20 px.
- Área principal flexible a la derecha, con cabecera blanca independiente y contenido debajo.
- Separación entre bloques de 16 px; padding exterior de 20 px y padding interno de tarjetas de 20–24 px.
- No usar un contenedor blanco gigante que elimine la separación entre tarjetas.
- No fijar la interfaz a las dimensiones de la imagen; aprovechar el ancho disponible.

```text
┌──────────────┬───────────────────────────────────────────────────┐
│ Logo         │ Cabecera: título | búsqueda | perfil             │
│              ├───────────────────────────────────┬───────────────┤
│ Menú         │ Ingresos | pedidos | ventas        │ Valor stock   │
│ Dashboard    │                                   ├───────────────┤
│ Inventario   │                                   │ Estados stock │
│ Ventas       ├──────────────────────┬────────────┴───────────────┤
│ Reportes     │ Resumen de costos    │                            │
│              ├──────────────────────┤ Demanda / gráfico          │
│ Herramientas │ Productos destacados │ principal                  │
│ Cerrar sesión│                      │                            │
└──────────────┴──────────────────────┴────────────────────────────┘
```
Los nombres son ejemplos de ubicación: utilizar únicamente módulos e indicadores que existan realmente.

## 4. Sidebar
- Fondo azul petróleo oscuro `#172B36`, esquinas redondeadas de 16 px, sin degradado fuerte ni borde exterior grueso.
- Logo blanco y nombre del sistema en la parte superior, con una línea divisoria discreta debajo.
- Agrupar enlaces según la navegación existente, con encabezados como Menú y Herramientas cuando corresponda.
- Iconos lineales de 18–20 px, alineados a la izquierda; etiquetas de 13–14 px, peso 500.
- Cada opción ocupa el ancho disponible, altura mínima de 44 px, padding horizontal de 12 px y separación vertical de 6 px.
- Opción activa: fondo `#40545F`, forma de cápsula, icono y texto blancos. Hover: `#304550`, transición de 180 ms.
- Mantener visibles las opciones autorizadas para cada rol y conservar cerrar sesión accesible. Si hay muchas opciones, permitir scroll interno.
- La tarjeta promocional azul inferior de la referencia es opcional: no crear un chatbot ni publicidad. Si existe un acceso útil equivalente, se puede estilizar con degradado azul y texto blanco; de lo contrario dejar el espacio libre.

## 5. Cabecera
Contenedor blanco con radio de 14–16 px, altura mínima de 64 px y distribución horizontal. Título de la sección a la izquierda (20–22 px, peso 700). A la derecha, buscador con fondo gris muy claro, icono de lupa, controles existentes y perfil con avatar circular. No añadir buscadores o notificaciones sin funcionamiento. En pantallas pequeñas permitir que los elementos se reorganicen.

## 6. Bento Grid: distribución de divs del dashboard
Usar CSS Grid en dos grupos principales, evitando una cuadrícula uniforme de tarjetas idénticas.

### Grupo superior
- Aproximadamente 70% del ancho: una tarjeta blanca horizontal que agrupa ingresos, pedidos y gráfico de ventas en tres zonas internas. Los ingresos se muestran con una cifra grande; pedidos en una subtarjeta oscura; ventas con gráfico compacto.
- Aproximadamente 30%: columna con una tarjeta azul de valoración de inventario y, debajo, cuatro pequeñas tarjetas verticales de estado de stock.
- Las zonas internas no necesitan bordes fuertes. Usar espacio, alineación y pequeños acentos de color para separarlas.

### Grupo inferior
- Aproximadamente 45% del ancho: columna de dos tarjetas blancas apiladas (resumen de costos y productos destacados, o indicadores equivalentes existentes).
- Aproximadamente 55%: una tarjeta blanca de mayor altura para el gráfico principal, ocupando la altura conjunta de las dos tarjetas izquierdas.
- Alinear los bordes superiores e inferiores de las columnas. La altura debe adaptarse al contenido; evitar recortes.

```css
/* Esquema adaptable a los componentes actuales */
.app-shell {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  gap: 16px;
  padding: 20px;
  min-height: 100dvh;
  box-sizing: border-box;
  background: var(--bg);
}
.main-content { min-width: 0; display: grid; align-content: start; gap: 16px; }
.dashboard-top { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 3fr); gap: 16px; }
.dashboard-bottom { display: grid; grid-template-columns: minmax(0, 45fr) minmax(0, 55fr); gap: 16px; }
.dashboard-stack { display: grid; gap: 16px; min-width: 0; }
.sales-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; align-items: center; }
.stock-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.dashboard-card {
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
  box-sizing: border-box;
}
```

## 7. Estilo de tarjetas y divs
- Tarjetas principales blancas, radio de 14–18 px, sombras muy suaves y borde gris casi imperceptible.
- Títulos de 15–17 px, peso 650–700, alineados a la izquierda. Añadir una pequeña línea vertical azul de 3 px junto a títulos destacados, como en la referencia.
- Métricas principales de 36–48 px, peso 700; métricas secundarias de 22–28 px.
- Texto auxiliar de 12–14 px en gris. Usar números tabulares cuando sea posible.
- Subtarjeta de pedidos: fondo azul petróleo, texto blanco, radio 16 px y pequeño icono circular con fondo semitransparente. Se puede usar una capa decorativa desplazada unos píxeles detrás sin cubrir información ni controles.
- Tarjeta de valoración: degradado azul claro hacia azul intenso, cifra blanca y gráfico pequeño si existen datos para mostrarlo.
- Tarjetas de stock: verde disponible, violeta bajo, rojo agotado y gris para stock inactivo solo si ese estado existe. Mostrar texto y número, no depender únicamente del color. El color debe conservar contraste suficiente.

```css
.card-blue { background: linear-gradient(145deg, #60AEF8, #1874D8); color: #fff; border-radius: 14px; }
.card-dark { background: #172B36; color: #fff; border-radius: 16px; }
.card-title { display: flex; align-items: center; gap: 8px; font-weight: 700; }
.card-title::before { content: ''; width: 3px; height: 20px; border-radius: 4px; background: var(--primary); flex-shrink: 0; }
.stock-tile { position: relative; min-height: 104px; border-radius: 12px; padding: 10px 6px; text-align: center; overflow: hidden; isolation: isolate; }
.stock-tile::after { content: ''; position: absolute; z-index: -1; bottom: -12px; left: 18%; width: 64%; height: 55%; border-radius: 30px 30px 0 0; background: rgba(255,255,255,.16); pointer-events: none; }
```
Para tarjetas verdes, violetas y rojas elegir texto oscuro o una variante de fondo más oscura según contraste; no sacrificar legibilidad por copiar la imagen.

## 8. Gráficos y listas
- Mantener las librerías y fuentes de datos existentes.
- Gráfico principal con barras anchas, esquinas superiores redondeadas, azul para el dato destacado y gris claro para los demás cuando sea semánticamente apropiado. Ejes discretos, etiquetas legibles y unidades reales.
- Gráficos compactos con barras finas y líneas suaves; no ocultar información necesaria para interpretar datos.
- Resumen de costos con barras horizontales de color y degradado sutil cuando la métrica lo permita. No alterar escalas ni proporciones reales.
- Listas de productos: miniatura si existe, nombre, código, precio y dato secundario alineado a la derecha. No inventar imágenes ni registros.
- Botones secundarios tipo cápsula, blancos, borde gris claro, texto oscuro. Filtros y selectores con el mismo lenguaje visual.

## 9. Adaptación al resto del sistema
Aplicar el mismo lenguaje visual a ventas, inventario, compras, proveedores, devoluciones, usuarios y reportes únicamente cuando dichos módulos existan. Mantener sus contenidos y acciones actuales.
- Encabezado de sección y acciones principales claramente diferenciados.
- Indicadores en tarjetas superiores cuando ya existan métricas.
- Tablas dentro de tarjetas blancas, encabezado gris claro, separadores finos, filas con hover discreto, paginación y filtros existentes.
- Formularios con etiquetas visibles, inputs de 42–44 px, borde gris, radio 8–10 px y foco azul.
- Botón primario azul; secundario blanco con borde; acciones destructivas en rojo con confirmaciones existentes.
- Modales blancos con esquinas redondeadas, jerarquía clara y controles accesibles.
- Evitar saturar todas las tarjetas con colores: reservar los acentos para indicadores, estados y acciones.

## 10. Tipografía y responsive
Usar la fuente existente si es adecuada; en caso contrario, Inter o una pila de fuentes del sistema sin dependencias nuevas innecesarias. Priorizar legibilidad y jerarquía.

```css
@media (max-width: 1200px) {
  .dashboard-top { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 900px) {
  .dashboard-bottom { grid-template-columns: minmax(0, 1fr); }
  .app-shell { grid-template-columns: minmax(0, 1fr); padding: 12px; }
  /* Adaptar el sidebar existente a navegación plegable o drawer accesible. */
}
@media (max-width: 600px) {
  .sales-summary { grid-template-columns: minmax(0, 1fr); }
  .stock-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dashboard-card { padding: 16px; }
}
```
Los puntos de ruptura son propuestas iniciales. Ajustarlos a los componentes reales. Permitir scroll horizontal dentro de tablas cuando sea necesario, nunca en toda la página. Mantener foco visible, navegación por teclado, contraste WCAG AA y respetar `prefers-reduced-motion`.

## 11. Criterios de aceptación
- [ ] La interfaz conserva el estilo Retail-X: sidebar oscuro, fondo gris claro, tarjetas blancas redondeadas y acentos azules.
- [ ] Dashboard con distribución asimétrica, sin espacios vacíos injustificados ni contenido cortado.
- [ ] Sidebar conserva rutas, permisos, navegación y cierre de sesión.
- [ ] Datos, gráficos, filtros, CRUD y demás operaciones mantienen su comportamiento.
- [ ] Diseño coherente en todos los módulos existentes y roles correspondientes.
- [ ] Verificar escritorio, tablet y móvil; sin desbordamiento general ni superposición.
- [ ] Ejecutar las comprobaciones disponibles del proyecto (compilación, lint, tipos y pruebas), informar fallos preexistentes y nuevos, y resumir archivos modificados.

## 12. Instrucción final al agente
Implementa el rediseño de forma incremental, reutilizando componentes y respetando la arquitectura actual. La imagen es una referencia estética, no una solicitud de copiar su marca, textos, datos ni funcionalidades. Prioriza una distribución visual equivalente con el contenido real del sistema. No realices cambios ajenos al diseño salvo los ajustes de presentación y navegación responsive estrictamente necesarios.

## 13. Implementación aplicada en QuantumSystem Web — diciembre de 2026

El diseño se aplicó exclusivamente al frontend web (`Frontend/`) para los roles Cliente,
Auxiliar Vial, Comerciante y Administrador. No se modificaron datos, permisos, rutas de
navegación, contratos API ni acciones de los formularios.

- Se agregó la capa visual `Frontend/src/styles/diseno-ventas-inventario.css`, cargada al final
  de `Frontend/src/main.tsx` para prevalecer sobre estilos anteriores.
- El sidebar usa fondo azul petróleo, texto blanco, opción activa con fondo blanco y texto/icono
  negro; el botón de despliegue se ubica junto al margen izquierdo cuando está oculto.
- Se eliminó el cuadrado del logotipo del sidebar y se conserva el texto `QUANTUM`.
- Las tarjetas, filtros, acciones rápidas, tablas, formularios, selector de empresa y cabeceras
  privadas usan fondo blanco, borde fino y franja superior negra de 4 px.
- Las acciones `Buscar estación`, `Iniciar carga`, `Planificar viaje` e `Historial` quedaron
  separadas de la tarjeta `Voltus Neo`; `Historial de cargas` quedó separado de sus registros.
- Los estados hover usan borde negro fino, elevación sutil y, en `Ver ruta`, texto negro sobre
  fondo blanco.
- Se mantuvo responsive para escritorio, tablet y móvil, incluyendo el drawer existente del
  sidebar en pantallas pequeñas.

### Chatbot

El chatbot conserva su flujo SSE y su integración con `/api/chatbot`. Durante la validación, la
causa de la aparente falta de conexión fue que el backend no estaba escuchando en el puerto
`4000`; la variable de la clave de Gemini sí estaba configurada. Con el backend iniciado,
`GET /api/chatbot/estado` respondió `enLinea: true` y una consulta de prueba devolvió `200`.
El frontend ahora vuelve a comprobar el estado cada vez que se abre el panel del chatbot, para
recuperarse si el backend se inicia después de cargar la web.
