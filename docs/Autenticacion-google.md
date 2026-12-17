# Autenticacion web con Google

## Flujo de acceso

El frontend web carga Google Identity Services en LoginModal.tsx. El boton oficial de Google aparece inmediatamente encima de Iniciar sesion. En Crear cuenta se mantiene el boton, pero se omite el texto «o continua con».

Google entrega un ID token al navegador y el frontend lo envia a POST /api/auth/google.

El backend valida firma, audiencia y correo verificado mediante google-auth-library.

- Si el correo ya existe, conserva su nombre y rol.
- Si no existe, crea un usuario con rol Cliente.
- Genera una contrasena aleatoria interna y la guarda unicamente como hash bcrypt.
- Emite la cookie httpOnly quantum_token, igual que el login tradicional.

La contrasena de Google nunca llega al backend ni se almacena.

## Administradores vinculados a Google

Un administrador autenticado puede crear una cuenta desde PaginaUsuarios.tsx marcando Vincular con Google y seleccionando explicitamente el rol Administrador.

El frontend envia usar_google: true a POST /api/usuarios. El backend genera una contrasena interna aleatoria. Cuando el usuario inicia sesion con el mismo correo Google verificado, /api/auth/google encuentra la fila existente y conserva el rol Administrador.

El rol nunca se concede automaticamente por dominio, correo o proveedor.

## Variables de entorno

Frontend: VITE_GOOGLE_CLIENT_ID
Backend: GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET

Mobile: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` y
`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (solo IDs públicos; nunca secretos). El Backend continúa
validando la audiencia con `GOOGLE_CLIENT_ID`.

El secreto de Google debe permanecer unicamente en Backend/.env. Despues de modificar variables VITE_*, hay que reiniciar Vite.

## Estado de Google en Mobile — diciembre de 2026

Mobile conserva la cadena `LoginButton -> GoogleAuthViewModel -> AuthViewModel -> AuthService` y ahora
separa los Client ID por plataforma en lugar de reutilizar un único valor. La cadena y el endpoint
el endpoint `POST /api/auth/google`, pero **el inicio de sesión con Google todavía no funciona en
Mobile**. El login tradicional no depende de este flujo.

El diagnóstico pendiente debe revisar Client ID, redirect URI de Expo, esquema de la aplicación,
configuración OAuth de Google Cloud y logs de `GoogleAuthViewModel`, sin exponer credenciales ni
copiar secretos al frontend.

## Diagnostico

Los dos metodos de acceso dependen de PostgreSQL. Si aparece 28P01 o password authentication failed, revisar PGHOST, PGPORT, PGDATABASE, PGUSER y PGPASSWORD en Backend/.env, y reiniciar el backend.
