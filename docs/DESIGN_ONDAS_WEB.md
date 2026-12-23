# QUANTUMSYSTEM — Ondas decorativas azules

## 1. Objetivo y alcance

Implementar exclusivamente las ondas decorativas de la imagen de referencia en el Frontend web. Analizar primero la arquitectura, los componentes de layout, el sidebar y los estilos existentes. Reutilizar la arquitectura establecida. No modificar el Backend, la aplicación móvil, las rutas, los permisos ni las funcionalidades.

Conservar exactamente los fondos actuales, colores de las cards, bordes, sombras, textos, iconos, dimensiones, distribución y comportamiento del sidebar. Los colores especificados a continuación corresponden únicamente a las ondas. No agregar ondas en la parte inferior del contenido principal.

## 2. Paleta exclusiva de las ondas

| Color | HEX | Uso |
|---|---|---|
| Azul marino profundo | `#041D3D` | Capa principal |
| Azul oscuro | `#07366D` | Transición |
| Azul intenso | `#105BB2` | Capa intermedia |
| Azul luminoso | `#2789EA` | Borde y reflejo |
| Azul claro | `#A7CFF8` | Transición suave |

Valores aproximados de la referencia visual. No sustituir la paleta existente de la interfaz.

## 3. Onda superior del fondo principal

- Colocar detrás del contenido, anclada a la esquina superior derecha del área principal, nunca sobre el sidebar.
- Recrear tres curvas superpuestas, asimétricas, amplias y suaves. La onda nace prácticamente invisible cerca del centro y asciende hacia la esquina superior derecha.
- La capa clara debe ser delgada; la intermedia azul intenso y la principal azul marino. Evitar curvas repetitivas, picos o formas de zigzag.
- Usar aproximadamente el 65% del ancho del área principal y 160–200 px de alto en escritorio, ajustando al layout existente sin cambiar su tamaño.
- Mantener el encabezado legible y las cards completamente por encima de la decoración. La onda no debe generar espacios adicionales ni desplazamientos.

### SVG de referencia: `wave-header.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 200" preserveAspectRatio="none">
  <defs>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#A7CFF8" stop-opacity="0"/>
      <stop offset=".5" stop-color="#2789EA" stop-opacity=".85"/>
      <stop offset="1" stop-color="#105BB2"/>
    </linearGradient>
    <linearGradient id="dark" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#07366D" stop-opacity="0"/>
      <stop offset=".55" stop-color="#07366D"/>
      <stop offset="1" stop-color="#041D3D"/>
    </linearGradient>
    <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2789EA" stop-opacity="0"/>
      <stop offset=".65" stop-color="#105BB2"/>
      <stop offset="1" stop-color="#07366D"/>
    </linearGradient>
  </defs>
  <path fill="url(#light)" d="M0 200 C180 200 285 184 390 140 S550 65 660 82 S820 125 1000 12 L1000 200 Z"/>
  <path fill="url(#dark)" d="M0 200 C230 200 320 190 440 143 S600 72 710 92 S850 62 930 20 Q970 0 1000 0 L1000 200 Z"/>
  <path fill="url(#ribbon)" d="M350 200 C530 200 640 195 755 142 S910 45 1000 48 L1000 64 C910 60 870 120 780 165 S650 200 590 200 Z"/>
</svg>
```

## 4. Onda del sidebar

- Ubicar una franja ondulada inmediatamente por encima de la sección del perfil del usuario, como separación decorativa entre navegación y perfil.
- Debe cubrir todo el ancho interior del sidebar, de borde a borde, respetando sus esquinas redondeadas.
- Altura aproximada: 65–80 px. Crear una cresta suave hacia el primer tercio, un descenso hacia el extremo derecho y una pequeña recuperación al final.
- Utilizar azul oscuro y azul intenso con degradado hacia azul luminoso. El fondo original del sidebar debe permanecer intacto y visible alrededor de la franja.
- No modificar el menú, el perfil, el botón Salir, el ancho, el comportamiento colapsable ni la posición de los elementos. La onda es una capa absoluta sin interacción.

### SVG de referencia: `wave-sidebar.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 80" preserveAspectRatio="none">
  <defs>
    <linearGradient id="side" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#07366D"/>
      <stop offset=".55" stop-color="#105BB2"/>
      <stop offset="1" stop-color="#2789EA"/>
    </linearGradient>
  </defs>
  <path fill="#07366D" opacity=".55" d="M0 30 C95 -12 160 75 260 47 L260 72 C165 85 95 10 0 60 Z"/>
  <path fill="url(#side)" d="M0 24 C100 -22 170 67 260 35 L260 61 C170 83 100 5 0 51 Z"/>
</svg>
```

## 5. Integración CSS orientativa

Guardar ambos SVG en la ubicación de recursos gráficos que corresponda a la arquitectura existente. Adaptar los selectores y las rutas reales; no crear layouts paralelos. Si los pseudoelementos ya están ocupados, utilizar elementos decorativos con `aria-hidden="true"`.

```css
/* Selectores ilustrativos: adaptar a los componentes reales. */
.main-layout {
  position: relative;
  isolation: isolate;
}
.main-layout::before {
  content: "";
  position: absolute;
  top: 0;
  right: 0;
  width: 65%;
  height: 190px;
  background: url('./wave-header.svg') right top / 100% 100% no-repeat;
  pointer-events: none;
  z-index: -1;
}
.sidebar-profile {
  position: relative;
  isolation: isolate;
}
.sidebar-profile::before {
  content: "";
  position: absolute;
  bottom: 100%;
  left: 0;
  width: 100%;
  height: 72px;
  background: url('./wave-sidebar.svg') center / 100% 100% no-repeat;
  pointer-events: none;
  z-index: -1;
}
@media (max-width: 768px) {
  .main-layout::before {
    width: 75%;
    height: 110px;
  }
}
```

Si el perfil tiene padding o márgenes, anclar la onda al ancho real del sidebar mediante una capa absoluta del contenedor padre. Mantener la alineación con el perfil y evitar que la onda cubra las opciones de navegación. Respetar el recorte de las esquinas del sidebar sin alterar el scroll existente. Verificar el apilamiento real de las cards y encabezados: si algún fondo opaco oculta la onda, ajustar únicamente la ubicación de la capa decorativa, sin cambiar los fondos originales.

## 6. Validación final

- Comparar visualmente con la última imagen de referencia y ajustar los puntos de las curvas, altura y posición hasta lograr la mayor similitud posible.
- Confirmar que solo existen dos zonas con ondas: superior derecha del fondo principal y zona inmediatamente superior al perfil del sidebar.
- No incorporar ondas inferiores, animaciones, nuevos colores de fondo ni rediseñar tarjetas.
- Mantener el funcionamiento de todos los botones, navegación, scroll y sidebar colapsado.
- Aplicar la decoración mediante el layout web compartido cuando corresponda, sin duplicar código ni cambiar la estructura de los roles.
- Comprobar el resultado en escritorio y tamaños reducidos y ejecutar las validaciones del Frontend existentes.

La geometría SVG es una reconstrucción aproximada de la referencia generada; ajustar visualmente en el navegador para lograr la coincidencia deseada. No modificar nada ajeno a las ondas.
