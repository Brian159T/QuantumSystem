# Quantum — Rediseño del contenido principal del cliente

## Objetivo
Modernizar la interfaz web del cliente de QuantumSystem siguiendo la propuesta visual de referencia: fondo claro, tarjetas blancas, detalles verdes, portada panorámica y jerarquía visual limpia. Adaptar el contenido existente, sin reemplazarlo por datos ficticios. Revisar AGENTS.md, componentes, estilos y contratos de datos antes de editar.

## Alcance y restricciones
- No modificar el sidebar: su rediseño se gestiona en Sidebar.md.
- No modificar el backend, base de datos, endpoints, autenticación, permisos, rutas, lógica de negocio, formularios, eventos ni funcionalidades existentes.
- Mantener el contenido y las acciones actuales, incluidos Buscar estación, Iniciar carga, Planificar viaje, Historial, Ver todas, Ver ruta y chatbot, cuando estén presentes.
- No crear funcionalidades nuevas para imitar la referencia. Si una sección visual no tiene equivalente funcional, adaptar su presentación al contenido disponible.
- No modificar el panel administrativo ni la aplicación móvil. Mantener las demás vistas del cliente operativas y aplicar estilos compartidos únicamente cuando sea seguro.

## Sistema visual
| Elemento | Color |
|---|---|
| Fondo principal | #F3F6FA |
| Tarjetas | #FFFFFF |
| Verde corporativo | #2DAF70 |
| Verde intenso | #087C45 |
| Fondo de iconos | #D1FAE5 |
| Títulos | #111827 |
| Texto secundario | #64748B |
| Bordes | #E2E8F0 |

Usar la tipografía existente o Inter si ya está disponible. Títulos de página de 28–32 px, títulos de sección de 24–28 px, texto de tarjetas de 15–16 px. Evitar mayúsculas excesivas, líneas negras y sombras fuertes. Usar radios de 14–20 px, bordes de 1 px y sombras suaves como `0 6px 20px rgba(15,23,42,.06)`. Márgenes de 24–32 px y separación de 16–24 px en escritorio.

## Encabezado
Mostrar el título Inicio y un subtítulo breve relacionado con la movilidad eléctrica. Integrar únicamente los controles de perfil o notificaciones que ya existan. No crear botones sin funcionalidad. Separador gris claro y alineación consistente.

## Portada principal
Crear o adaptar una zona visual panorámica de aproximadamente 260–320 px de altura en escritorio, con radio de 20 px y fondo oscuro #142326. Reservar la zona derecha para una futura fotografía. En la izquierda, título «Carga, conduce y viaja con Quantum», con Quantum en verde, y texto breve sobre las funcionalidades disponibles. Si se incluye un botón Buscar estación, debe reutilizar la acción existente. No añadir carrusel, indicadores ni navegación de diapositivas si no existen.

## Accesos rápidos
Organizar las cuatro acciones existentes en una cuadrícula de cuatro columnas en escritorio. Tarjetas blancas horizontales, icono a la izquierda sobre fondo verde claro de 52–60 px con radio de 14 px y título a la derecha. Eliminar separadores negros internos. Mantener toda la tarjeta accesible mediante su mecanismo de interacción existente. Hover suave con borde verde y elevación ligera. Adaptar a dos columnas en tablet y una o dos en móvil según espacio disponible.

## Estaciones cercanas
- Encabezado «Estaciones cercanas» con icono de ubicación verde, enlace Ver todas existente y separador gris claro con acento verde opcional.
- Cuadrícula de tres columnas en escritorio, dos en tablet y una en móvil. Tarjetas de altura coherente, fondo blanco, borde sutil y radio de 16 px.
- Reservar una franja superior de 120–150 px para una futura fotografía de cada estación; dejarla vacía con fondo neutro #E2E8F0 mientras no haya imagen.
- Mostrar distancia en la esquina superior derecha solo si existe un valor real. Mostrar nombre de estación, icono de carga, disponibilidad y precio con jerarquía clara.
- Disponibilidad: indicador verde claro si hay conectores libres, ámbar o rojo suave si corresponde al estado real. No inferir estados a partir de datos ausentes.
- Precio y distancia: mantener unidades y moneda reales. Si falta un dato, mostrar «No disponible» o un guion, sin valores inventados ni etiquetas incompletas como «km» aislado.
- Botón Ver ruta con borde verde, icono de navegación y hover verde claro; conservar su acción original.
- Alinear el pie de las tarjetas mediante flexbox y permitir nombres largos sin superposición ni recortes innecesarios.

## Chatbot y estados

## Catálogo inicial de repuestos

La interfaz web del Cliente incorpora una pestaña `Repuestos` con tres grupos: repuestos exclusivos de vehículos eléctricos, carrocería e iluminación, y accesorios de carga. Cada card incluye un icono acorde, nombre, función cuando está disponible, demanda estimada, precio `Consultar`, tienda `Quantum Repuestos` y un espacio reservado vacío para la imagen real que se incorporará posteriormente. No se usan imágenes ficticias ni URLs externas.
Conservar el chatbot y su comportamiento, ajustando únicamente su presentación si es necesario: botón flotante circular verde, sombra suave y foco visible. Mantener estados de carga, error y listas vacías existentes; mejorar solo su aspecto. Evitar que el botón tape acciones importantes.

## Imágenes pendientes
No generar, descargar ni buscar imágenes. No utilizar fotografías de stock ni URLs ficticias. Dejar vacíos todos los espacios destinados a nuevas imágenes, incluyendo portada y estaciones. Preparar contenedores con proporciones estables y `object-fit: cover` para cuando el propietario incorpore las imágenes. Mantener imágenes originales ya utilizadas por el sistema, si corresponde.

## Implementación y validación
Reutilizar componentes, iconos y dependencias existentes. Encapsular CSS para no afectar al administrador ni al sidebar. Usar diseño responsive, contraste accesible, foco visible y transiciones de 150–200 ms. Respetar preferencias de movimiento reducido. No sustituir datos de la API por constantes o mocks.

Comprobar que las acciones, rutas, datos dinámicos y estados originales siguen funcionando; revisar escritorio, tablet y móvil web, sin scroll horizontal. Ejecutar las comprobaciones disponibles del proyecto. Al finalizar, indicar archivos modificados, cambios visuales, pruebas realizadas y espacios de imágenes pendientes. No realizar cambios funcionales para resolver problemas ajenos a este encargo; reportarlos por separado.
