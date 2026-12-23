# DESIGN MOBILE — Retail-X Blue

## 1. Objetivo
Rediseñar la aplicación móvil tomando como referencia la maqueta azul aprobada. Priorizar los contenedores (cards), fondos, ondas decorativas y jerarquía visual. Adaptar los contenidos reales del sistema de ventas e inventario; los nombres, importes, productos y gráficos de la maqueta son ilustrativos, no datos que deban incorporarse. Mantener arquitectura, navegación, roles, permisos, API y funcionalidades existentes. No modificar el backend para conseguir efectos visuales.

## 2. Paleta visual
Los siguientes valores son aproximaciones de la referencia, salvo el azul principal, que coincide con el sidebar web.

| Token | Color | Uso |
|---|---|---|
| primary | `#172B36` | Encabezados, botón principal, selección activa |
| navy | `#0D283A` | Extremo oscuro del degradado |
| blue | `#28658E` | Ondas, gráficos y acentos |
| sky | `#80B9DE` | Ondas claras y degradados |
| background | `#EAF1F8` | Fondo general |
| backgroundLight | `#F4F7FB` | Extremo claro del fondo |
| surface | `#FFFFFF` | Tarjetas |
| surfaceTint | `#F5F8FC` | Superficies secundarias |
| border | `#DCE5EF` | Bordes y divisores |
| text | `#102333` | Texto principal |
| muted | `#52677A` | Texto secundario |
| success | `#16803D` | Stock disponible y crecimiento |
| warning | `#B66A00` | Stock bajo |
| danger | `#D92D45` | Sin stock y errores |

Eliminar el verde como color de marca; conservarlo únicamente como indicador semántico de éxito o disponibilidad. Evitar negro puro y azules saturados en grandes superficies.

## 3. Fondo general y ondas
- Fondo continuo de pantalla: degradado vertical suave de `#F4F7FB` a `#EAF1F8` y `#DCEAF7` hacia abajo.
- Encabezado oscuro: degradado diagonal `#172B36` → `#0D283A` → `#28658E`, con texto blanco.
- La transición entre encabezado y contenido debe ser una composición de 2 o 3 ondas Bézier superpuestas, no una línea recta ni una imagen rasterizada estirada.
- Primera onda azul medio, segunda azul claro translúcido y última del mismo color que el fondo del contenido. Altura visual de 48–72 dp; ancho completo. El encabezado puede tener 180–220 dp incluyendo el área decorativa, ajustándose al contenido y al área segura.
- En el pie de pantallas como Inventario, incorporar ondas invertidas de 80–120 dp, con degradados de azul claro a azul oscuro. Mantenerlas detrás del contenido y fuera de la navegación inferior. No deben tapar textos, interceptar toques ni crear espacios vacíos artificiales.
- No añadir ondas dentro de cada tarjeta: reservarlas para las transiciones del fondo.

### Ejemplo React Native: onda superior
Usar `react-native-svg` si está disponible o es compatible con el entorno. En Expo, verificar versiones mediante `npx expo install react-native-svg expo-linear-gradient` antes de incorporar dependencias. Si el proyecto usa Expo SDK 54, mantener esa versión y sus dependencias compatibles. No instalar paquetes innecesarios.

```tsx
import Svg, { Defs, LinearGradient, Stop, Path } from 'react-native-svg';

export function HeaderWave() {
  return (
    <Svg width="100%" height={64} viewBox="0 0 390 64"
      preserveAspectRatio="none" pointerEvents="none"
      style={{ position: 'absolute', bottom: -1, left: 0 }}>
      <Defs>
        <LinearGradient id="wave" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#28658E" />
          <Stop offset="100%" stopColor="#80B9DE" />
        </LinearGradient>
      </Defs>
      <Path d="M0 8 C95 55 170 2 260 25 S350 58 390 12 V64 H0 Z"
        fill="url(#wave)" opacity={0.75} />
      <Path d="M0 34 C110 2 170 53 270 39 S350 20 390 38 V64 H0 Z"
        fill="#80B9DE" opacity={0.55} />
      <Path d="M0 49 C105 12 180 55 275 48 S350 38 390 51 V64 H0 Z"
        fill="#F4F7FB" />
    </Svg>
  );
}
```

Para la onda inferior, reutilizar el componente con curvas invertidas verticalmente y colores ajustados al fondo local. Mantener el SVG en una capa absoluta decorativa. Reservar espacio en el encabezado para que la onda no cubra el saludo ni los controles. Ajustar el último relleno al color exacto de la superficie contigua para evitar costuras.

## 4. Diseño de los divs (View / cards)
En React Native, utilizar `View` y componentes reutilizables, no etiquetas HTML `div`. El estilo debe ser blanco, ligeramente elevado, con esquinas suaves y márgenes consistentes. Evitar bordes negros gruesos, sombras intensas y tarjetas excesivamente pequeñas.

| Propiedad | Valor recomendado (dp) |
|---|---|
| Margen horizontal de pantalla | 16 |
| Separación entre tarjetas | 12 |
| Separación entre secciones | 16 |
| Radio de tarjeta | 18–22 |
| Padding interno | 14–16 |
| Borde | 1, `#DCE5EF` |
| Radio de contenedor de icono | 14 |
| Tamaño del contenedor de icono | 44–48 |
| Altura mínima de tarjeta KPI | 100–112 |
| Altura mínima de control táctil | 44–48 |

```tsx
const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCE5EF',
    padding: 16,
    shadowColor: '#172B36',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  row: { flexDirection: 'row', gap: 12 },
  kpi: { flex: 1, minWidth: 0, minHeight: 108 },
  iconBox: {
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: '#DCEEFF',
    alignItems: 'center', justifyContent: 'center',
  },
});
```

Importar `StyleSheet` desde `react-native`. Para tarjetas con degradado, utilizar un contenedor exterior para la sombra y uno interior con `overflow: 'hidden'` y el mismo radio; no recortar la sombra exterior. Mantener degradados muy sutiles de blanco a `#F5F8FC`. Usar iconos lineales coherentes de 22–26 dp, preferentemente la librería ya instalada.

## 5. Distribución del inicio — Bento Grid móvil
La composición debe adaptarse a la pantalla, no reducir una cuadrícula de escritorio hasta hacerla ilegible.

```text
┌─────────────────────────────┐
│ ☰    Nombre del sistema   ◉ │
│ Hola, usuario               │
│ Panel de gestión y ventas   │
│ ~~~~~ ondas azules ~~~~~~~~ │
├──────────────┬──────────────┤
│ Ventas hoy   │ Productos    │
├──────────────┼──────────────┤
│ Clientes     │ Pedidos      │
├──────────────┴──────────────┤
│ Ventas de la semana         │
│ Gráfico de barras           │
├─────────────────────────────┤
│ Accesos rápidos             │
│ [Ventas] [Stock] [Productos]│
│ [Clientes][Reportes][Compras]│
├─────────────────────────────┤
│ Inicio Ventas  +  Stock ... │
└─────────────────────────────┘
```

- Encabezado: menú, nombre del sistema, notificaciones y perfil solo si existen. Saludo de 24–28 sp y subtítulo de 14–15 sp. La imagen decorativa del encabezado es opcional; si no hay un recurso pertinente, dejarlo limpio, sin inventar imágenes.
- KPI: cuadrícula de dos columnas, dos filas, con icono a la izquierda, etiqueta de 12–14 sp, valor en negrita de 22–26 sp y detalle secundario. Permitir que valores largos se ajusten sin truncar importes importantes.
- Gráfico: tarjeta de ancho completo, título y acción existente; barras redondeadas con degradado `#80B9DE` → `#28658E` → `#172B36`. Altura aproximada 140–180 dp. Usar datos reales y librería de gráficos existente.
- Accesos rápidos: tarjeta blanca con cuadrícula de tres columnas y dos filas cuando el ancho lo permita. Botones de fondo pastel azul, lavanda o naranja suave; icono centrado y texto legible. Mostrar únicamente rutas autorizadas.
- Navegación inferior: fondo blanco, iconos azul grisáceo, opción activa `#172B36`, separación superior fina. Botón central circular oscuro únicamente si existe una acción principal adecuada. Mantener la navegación actual y adaptar su presentación sin introducir rutas ficticias.

## 6. Inventario
Encabezado azul oscuro con título centrado y acciones existentes. Contenido sobre superficie clara con esquinas superiores de 24 dp. Distribuir tres indicadores de stock en una fila si caben: disponible azul claro, bajo amarillo suave, agotado rojo suave. En pantallas estrechas, permitir reorganización sin cortar texto.

Buscador de 48 dp de alto, fondo `#F4F7FB`, borde `#DCE5EF`, radio 24 dp. Filtros por categoría en chips redondeados con selección azul oscuro y texto blanco; permitir desplazamiento horizontal.

Cada producto se presenta en una tarjeta horizontal blanca: imagen de 64–80 dp en superficie azul grisácea, nombre y código a la derecha, estado de stock con punto de color y precio alineado al extremo derecho cuando exista espacio. En pantallas pequeñas, colocar el precio debajo del nombre. Menú de acciones solo si está autorizado. Si no hay imagen, usar un placeholder neutro. No inventar precios ni existencias.

## 7. Tipografía, interacción y adaptación
- Utilizar la tipografía del sistema o la fuente ya instalada; pesos 400–700. Títulos de sección 18–20 sp; texto normal 14–16 sp.
- Respetar el escalado de fuente, contraste, áreas seguras, teclado y orientación. Usar `useWindowDimensions` y tamaños flexibles; evitar anchuras absolutas basadas en la maqueta.
- Mantener scroll vertical natural; usar FlatList para listados extensos y evitar listas virtualizadas anidadas en ScrollView del mismo eje.
- Ondas y degradados no deben afectar el rendimiento ni interceptar gestos. Mantener estados de carga, vacío y error existentes con la nueva estética.
- En todas las pantallas, reutilizar tokens, Card, ScreenBackground, HeaderWave, botones y chips según la arquitectura actual. No crear una segunda arquitectura paralela.

## 8. Instrucciones de implementación para el agente
1. Inspeccionar estructura móvil, estilos, componentes, navegación y dependencias antes de editar.
2. Identificar componentes existentes que puedan reutilizarse; centralizar tokens de diseño según las convenciones del proyecto.
3. Implementar fondos y ondas, luego tarjetas y distribución, y finalmente adaptar pantallas existentes.
4. No modificar contratos de API, base de datos, permisos, lógica de ventas, inventario ni autenticación. No agregar módulos por aparecer en la maqueta.
5. Validar compilación, navegación, scroll, áreas seguras, contraste y estados de carga/error en Android e iOS cuando estén disponibles.
6. Informar archivos modificados, dependencias añadidas y pruebas realizadas. Si alguna característica no existe, adaptar el diseño a lo que sí está implementado.

## 9. Criterios de aceptación
- Identidad azul oscuro `#172B36` coherente con el sidebar web.
- Fondo claro con degradado suave y ondas multicapa visibles, sin costuras ni superposición con contenido.
- Cards blancas redondeadas, sombras discretas, separación uniforme y jerarquía clara.
- Inicio con cuadrícula de KPI, gráfico y accesos rápidos cuando existan; inventario con indicadores y tarjetas de productos.
- Diseño adaptable a distintos tamaños de teléfono, sin desbordamientos ni pérdida de funcionalidad.
- Todos los datos y acciones provienen del sistema existente.

Los tamaños y colores secundarios son propuestas de implementación derivadas visualmente de la maqueta; no son medidas extraídas de un archivo de diseño original. Los fragmentos de código son orientativos y deben integrarse y probarse en el proyecto real.
