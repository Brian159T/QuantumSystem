# Quantum — Rediseño exclusivo del sidebar

## Objetivo
Rediseñar únicamente el menú lateral de la interfaz web del cliente de QuantumSystem, siguiendo la propuesta visual oscura, minimalista y tecnológica. Antes de editar, revisa AGENTS.md, los componentes existentes y sus estilos.

## Restricciones obligatorias
- No modificar funcionalidades, rutas, permisos, autenticación, cierre de sesión, estados, eventos ni llamadas a la API.
- Mantener el comportamiento de expansión y contracción del sidebar y su adaptación a dispositivos móviles.
- No modificar el panel administrativo ni el contenido principal, salvo ajustes mínimos de distribución necesarios para integrar el sidebar.
- Reutilizar el logotipo original, los iconos disponibles y los datos reales del usuario. No instalar dependencias innecesarias.

## Diseño visual
- Fondo oscuro con degradado discreto de #142326 a #101A1D; texto principal #FFFFFF y secundario #A8B7BA.
- Ancho orientativo de 260–290 px en escritorio, respetando el layout existente. Altura completa y distribución vertical mediante flexbox.
- Encabezado con logotipo Quantum y, si encaja con el contenido existente, subtítulo «Movilidad eléctrica». No inventar ni reemplazar el logotipo.
- Etiqueta «Tu espacio Quantum» en tamaño pequeño y color gris claro.
- Mantener las opciones Inicio, Carga, Talleres y Emergencias, con sus rutas originales. Si existen otras opciones, conservarlas.
- Cada opción tendrá icono y texto alineados horizontalmente, altura aproximada de 48–54 px, separación de 8 px y radio de 12–14 px.
- Opción activa: fondo verde con degradado #2DAF70 a #087C45, texto e icono blancos. Hover de opciones inactivas: fondo blanco translúcido. Eliminar bordes negros gruesos.
- Iconos uniformes de 22–24 px. Tipografía existente o Inter si ya está disponible; peso 500–600.
- Incorporar un detalle geométrico verde oscuro muy discreto mediante CSS en la zona inferior, sin interferir con los controles.
- Pie anclado abajo con separador translúcido, avatar con inicial real, saludo y rol del usuario. Botón Salir con borde verde claro, fondo transparente y hover suave.
- Mantener el botón de colapsar accesible y visualmente integrado; en modo compacto conservar iconos y etiquetas accesibles.

## Imágenes
Si se necesita una imagen nueva, dejar su espacio vacío por el momento. No descargar, generar ni utilizar imágenes de ejemplo. El propietario las incorporará después. Conservar el logotipo existente.

## Adaptación y validación
Usar estilos encapsulados en el sidebar del cliente, evitando reglas globales que afecten otras vistas. Mantener contraste accesible, foco visible, navegación por teclado y transiciones suaves de 150–200 ms. Adaptar el diseño a los breakpoints existentes sin provocar desplazamiento horizontal.

Verificar navegación, opción activa, colapso, sesión y cierre de sesión. Ejecutar las comprobaciones disponibles del proyecto y comunicar los archivos modificados y cualquier limitación. No realizar cambios ajenos al rediseño.
