# Validaciones no ejecutables actualmente y trabajo futuro

Este documento registra las validaciones que no pudieron cerrarse con el estado y el entorno disponibles el 18 de diciembre de 2026. No representa fallos confirmados del sistema; indica dependencias, alcance o evidencia que todavía falta.

## 1. Pruebas funcionales pendientes

| Validación | Motivo actual | Condición para ejecutarla |
|---|---|---|
| Reserva válida y persistencia completa | Crearía datos reales y no se dispone de un flujo autorizado de limpieza ni de una cuenta administrativa de prueba. | Base de datos de pruebas, datos semilla y procedimiento de limpieza o rollback. |
| Gestión administrativa de usuarios, vehículos, colores, estaciones, talleres y productos | Requiere credenciales de prueba por rol y mutaciones controladas. | Usuarios de prueba con roles Administrador, Comerciante y Auxiliar Vial. |
| Solicitud y seguimiento de asistencia vial | La implementación actual expone principalmente el catálogo y el CRUD del proveedor; no se evidenció el flujo completo de solicitud del cliente. | Implementar el flujo de solicitud/seguimiento o delimitarlo formalmente como consulta de catálogo. |
| Flujo completo móvil de QR | La descarga PNG no está confirmada en Expo Go. | Ejecutar en un dispositivo físico con Expo Go compatible o Development Build, permisos de galería y evidencia de archivo guardado. |
| Google Sign-In en Mobile | La documentación registra que todavía no funciona de forma confirmada en Mobile. | Configuración OAuth válida, dispositivo compatible y prueba en Expo Go/Development Build. |
| Gráficos de Grafana en Mobile | La documentación registra que todavía no cargan correctamente desde el dispositivo. | Grafana accesible por LAN o despliegue, sesión válida y prueba desde dispositivo móvil. |

## 2. Pruebas de rendimiento pendientes

- Prueba de carga y concurrencia con k6 o JMeter para los endpoints públicos y protegidos.
- Percentiles p50, p95 y p99 con diferentes cantidades de usuarios simultáneos.
- Medición repetida de consultas de PostgreSQL y tiempos de conexión.
- Tiempo de carga web mediante Lighthouse en un navegador y red definidos.
- Tiempo de respuesta de Mobile en dispositivo físico, diferenciando red, API y renderizado.
- Medición independiente del chatbot: recuperación vectorial, llamada al proveedor de IA, primer token, respuesta completa, errores y límites de cuota.
- Prueba de estabilidad prolongada y comportamiento ante rate limits.

Estas mediciones requieren fijar una configuración de hardware, red, cantidad de registros, número de usuarios y umbrales de aceptación. Los tiempos puntuales de la prueba de humo no sustituyen estas mediciones.

## 3. Pruebas de usabilidad pendientes

Se debe seleccionar una muestra de participantes y pedirles realizar, como mínimo, estas tareas:

1. Consultar las características de un vehículo.
2. Buscar una estación de carga.
3. Consultar un taller autorizado.
4. Consultar repuestos por tienda.
5. Registrar una reserva.
6. Consultar al chatbot.

Después se debe aplicar el cuestionario SUS de diez ítems, registrar tiempos, errores, ayuda solicitada, éxito de tarea y observaciones. También conviene separar resultados del frontend web y Mobile.

## 4. Pruebas de aceptación pendientes

Falta definir si participarán potenciales clientes, personal de Quantum Motors o ambos grupos. Luego se debe aplicar el cuestionario Likert aprobado por el proyecto, calcular promedios por indicador y establecer un criterio de aceptación, por ejemplo:

- promedio general mínimo;
- porcentaje mínimo de respuestas 4 o 5;
- cumplimiento por módulo;
- observaciones cualitativas y solicitudes de mejora.

No deben presentarse resultados de aceptación hasta contar con respuestas reales y trazables.

## 5. Evaluación completa del chatbot RAG

La prueba normal ejecutada falló porque la vectorización hacia Gemini devolvió `fetch failed`. Para cerrar la evaluación se requiere:

- restablecer y verificar conectividad saliente a Gemini;
- confirmar que el modelo configurado sea válido y esté disponible;
- preparar al menos 20 preguntas con respuesta esperada y fuente de verdad;
- incluir preguntas técnicas, autonomía, batería, mantenimiento, garantías, postventa, repuestos, estaciones y preguntas sin documentación;
- medir precisión, relevancia de recuperación, fidelidad, pertinencia, abstención ante información ausente y latencia;
- conservar las fuentes devueltas por el RAG como evidencia.

La API key debe verificarse únicamente por existencia y nunca copiarse a documentación, logs o resultados.

## 6. Despliegue y aceptación en entorno final

La validación actual se hizo en entorno local. Antes de afirmar resultados de producción se debe repetir el protocolo en el despliegue final, incluyendo HTTPS, CORS, cookies, variables de entorno, base de datos alojada, Grafana, acceso móvil y límites del proveedor de IA.
