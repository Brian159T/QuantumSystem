# Estado de autenticación Google en Mobile

## Fecha

8 de diciembre de 2026

## Objetivo

Agregar inicio de sesión con Google en la aplicación Mobile sin modificar el funcionamiento del login Google existente en la web.

## Arquitectura conservada

El flujo Mobile mantiene la arquitectura del proyecto:

```text
LoginButton
  -> GoogleAuthViewModel
  -> AuthViewModel
  -> AuthService
  -> Config/http
  -> POST /api/auth/google
```

El backend valida el `id_token` de Google, busca o crea el usuario y devuelve el JWT normal de QuantumApp. Mobile guarda ese JWT mediante el mecanismo existente.

## Cambios realizados

### Backend

- `Backend/src/config.ts` ahora mantiene `GOOGLE_CLIENT_ID` como audiencia web principal.
- También acepta audiencias adicionales mediante:
  - `GOOGLE_ANDROID_CLIENT_ID`
  - `GOOGLE_IOS_CLIENT_ID`
  - `GOOGLE_CLIENT_IDS` separado por comas.
- `Backend/src/modulos/auth/controlador.ts` valida el token contra todas las audiencias configuradas.
- El endpoint web existente `POST /api/auth/google` no fue cambiado en su comportamiento.

### Mobile

- `GoogleAuthViewModel` admite:
  - `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
  - `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`
  - `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`
  - `EXPO_PUBLIC_GOOGLE_CLIENT_ID` solo como compatibilidad para web.
- Android/iOS ya no reutilizan el Client ID web como fallback. Esto evita el error
  `Custom scheme URIs are not allowed for 'WEB' client type`.
- El nombre antiguo `ID_CLIENTE_GOOGLE_APP` debe renombrarse a
  `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`, porque Expo solo expone al bundle las
  variables con prefijo `EXPO_PUBLIC_`.
- `LoginButton` espera a que la solicitud OAuth esté preparada y muestra el error recibido de Google.
- El botón `Continuar con Google` quedó encima de `Iniciar sesión`, con separación de 8 px.
- Se agregó el `bundleIdentifier` de iOS:

```text
com.brianz14.QuantumApp
```

- Se instaló `expo-system-ui` en versión compatible con SDK 54:

```text
expo-system-ui ~6.0.9
```

### Configuración nativa local

Se generó la carpeta nativa con Expo SDK 54. Los archivos `android/` están ignorados por Git.

Se configuró localmente:

- `Mobile/android/local.properties` con el Android SDK:

```text
C:\Users\MS\AppData\Local\Android\Sdk
```

- `Mobile/android/gradle.properties` para usar el JDK incluido en Android Studio:

```text
C:\Program Files\Android\Android Studio\jbr
```

Esto evita que Gradle use Java 8. Expo SDK 54 requiere un JDK moderno.

## Versiones verificadas

- Expo: `54.0.37` / SDK `54.0.0`
- React Native: `0.81.5`
- `expo-auth-session`: `~7.0.11`
- `expo-web-browser`: `~15.0.11`
- `expo-system-ui`: `~6.0.9`
- Android package: `com.brianz14.QuantumApp`
- iOS bundle ID: `com.brianz14.QuantumApp`
- Scheme: `quantumapp`

TypeScript y ESLint pasaron correctamente en Mobile. TypeScript también pasó en Backend.

## Error encontrado al probar con Expo Go

Google mostró:

```text
Error 400: invalid_request
redirect_uri=exp://192.168.0.17:8081
```

Esto ocurre porque Expo Go genera un redirect `exp://...` y no ejecuta la aplicación con el package/scheme nativo de QuantumApp. Google bloquea ese flujo OAuth.

Para probar Google se necesita una Development Build, no Expo Go.

## Configuración pendiente en variables de entorno

En `Mobile/.env` se recomienda usar:

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=client-id-web
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=client-id-android
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=client-id-ios
```

En `Backend/.env`:

```env
GOOGLE_CLIENT_ID=client-id-web
GOOGLE_ANDROID_CLIENT_ID=client-id-android
GOOGLE_IOS_CLIENT_ID=client-id-ios
```

No guardar secretos de Google en Mobile. Los Client ID son públicos; los secretos deben permanecer únicamente en Backend.

## Comando para continuar la prueba

Con un teléfono Android conectado por USB y la depuración USB autorizada:

```powershell
cd "D:\Proyecto de Grado\QuantumSystem\Mobile"

$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
$env:GRADLE_USER_HOME="$env:USERPROFILE\.gradle"
$env:Path="$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:Path"

adb devices
npx expo run:android
```

`adb devices` debe mostrar el teléfono como `device`.

## Estado de la compilación

La compilación avanzó hasta tareas nativas de Expo, React Native, CMake y Kotlin. Los mensajes observados fueron advertencias de APIs deprecated, manifests antiguos y rutas largas de CMake; no eran errores fatales.

El resultado esperado es:

```text
BUILD SUCCESSFUL
Installing APK
```

## Importante

- No se modificó ningún archivo de `Frontend`.
- El login web conserva su Client ID, endpoint y cookie JWT.
- Expo Go puede seguir utilizándose para probar el resto de funcionalidades.
- Google debe probarse en la Development Build instalada por `npx expo run:android`.
