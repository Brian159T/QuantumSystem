import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useIdTokenAuthRequest } from 'expo-auth-session/providers/google';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;

type ResultadoGoogle =
  | { type: 'success'; params: { id_token: string } }
  | { type: 'cancel' }
  | { type: 'error'; params: { error_description: string } };

export function useGoogleAuth() {
  // AuthSession se conserva para Mobile Web. En Android/iOS se usa el SDK
  // nativo y no se ejecuta promptAsync ni se genera un redirect_uri.
  const [googleRequest, , promptAsync] = useIdTokenAuthRequest({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    // Solo evita que AuthSession falle al inicializarse en native; el flujo
    // Android/iOS real no llama a promptAsync.
    androidClientId: GOOGLE_WEB_CLIENT_ID,
    iosClientId: GOOGLE_WEB_CLIENT_ID,
    selectAccount: true,
    scopes: ['openid', 'profile', 'email'],
  });

  useEffect(() => {
    if (Platform.OS === 'web') return;

    // El Client ID web es el server client ID y permite al backend validar la
    // audiencia del ID token. Android se identifica por package + SHA-1.
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
    });
  }, []);

  const iniciarSesion = async (): Promise<ResultadoGoogle> => {
    if (Platform.OS === 'web') {
      const result = await promptAsync();
      if (result.type !== 'success') {
        if (result.type !== 'error') return { type: 'cancel' };
        return {
          type: 'error',
          params: {
            error_description:
              result.params?.error_description ||
              'Google rechazó la autorización.',
          },
        };
      }

      const credential = result.params.id_token;
      return credential
        ? { type: 'success', params: { id_token: credential } }
        : { type: 'error', params: { error_description: 'Google no devolvió un ID token válido.' } };
    }

    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const result = await GoogleSignin.signIn();

      if (result.type !== 'success') return { type: 'cancel' };
      if (!result.data.idToken) {
        return { type: 'error', params: { error_description: 'Google no devolvió un ID token válido.' } };
      }

      return { type: 'success', params: { id_token: result.data.idToken } };
    } catch (error: unknown) {
      const codigo =
        typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';

      if (codigo === statusCodes.SIGN_IN_CANCELLED) return { type: 'cancel' };

      return {
        type: 'error',
        params: {
          error_description:
            error instanceof Error
              ? error.message
              : 'No se pudo iniciar sesión con Google en este dispositivo.',
        },
      };
    }
  };

  return {
    googleReady: Platform.OS === 'web' ? Boolean(googleRequest) : Boolean(GOOGLE_WEB_CLIENT_ID),
    iniciarSesion,
  };
}
