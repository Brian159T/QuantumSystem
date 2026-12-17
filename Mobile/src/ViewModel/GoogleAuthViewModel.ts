import * as WebBrowser from 'expo-web-browser'
import { useIdTokenAuthRequest } from 'expo-auth-session/providers/google'

WebBrowser.maybeCompleteAuthSession()

// Los IDs son públicos por diseño; la validación de audiencia y firma ocurre en Backend.
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID
const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID

export function useGoogleAuth() {
  return useIdTokenAuthRequest({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
    selectAccount: true,
    scopes: ['openid', 'profile', 'email'],
  })
}
