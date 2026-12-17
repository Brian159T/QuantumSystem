# Actualización visual y de usabilidad — diciembre de 2026

## Frontend Web

Se aplicó `docs/DESIGN TESLA.md` únicamente al área de contenido principal autenticada de
Cliente, Administrador, Comerciante y Auxiliar Vial. La implementación está encapsulada en
`Frontend/src/styles/diseno-privado.css` bajo `.espacio-privado .contenido` y
`.espacio-privado .contenido__cuerpo`.

Se incorporaron fondo blanco, superficies off-white, tipografía Inter, azul `#3e6ae1` para CTA
primarios, radios compactos, bordes claros, sombras discretas y estados de foco/hover. No se
modificaron el sidebar, la navegación, Invitado, login, registro ni páginas públicas.

Los cuatro efectos de reflejo Web continúan limitados a Cliente y Administrador. Comerciante y
Auxiliar Vial reciben el rediseño base, pero no las capas luminosas.

## Frontend Mobile

- El mapa de Estaciones de carga se igualó al mapa de Talleres: altura 640, radio 16, margen
  superior 16 y scroll vertical conservado. No se modificaron marcadores, geolocalización, OSRM,
  zoom, controles ni rutas.
- Las tarjetas de Inicio Usuario, Estaciones de carga y Talleres autorizados incorporan el estilo
  `cardDivider`: 1px, color oscuro suave en tarjetas blancas, con márgenes internos de 10 y 12.
- Mobile no utiliza el diseño Tesla.
- El componente `ReflectionCard` conserva las capas de reflejo y las activa únicamente para
  Cliente y Administrador; Comerciante, Auxiliar Vial e Invitado quedan excluidos.

## Backend y datos

No se modificaron Backend, PostgreSQL, endpoints, permisos, autenticación, chatbot, reservas,
QR, reportes PDF ni Grafana Web.

## Verificación

- `npx tsc --noEmit` en Mobile: correcto.
- `npm run build` en Frontend: correcto.
- No se instalaron dependencias nuevas.
- Pendiente: comprobación visual manual en navegador por rol y prueba física del mapa/scroll en
  Expo Go Android.
