import * as WebBrowser from 'expo-web-browser'
import { useIdTokenAuthRequest } from 'expo-auth-session/providers/google'

WebBrowser.maybeCompleteAuthSession()

const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID

export function useGoogleAuth() {
  return useIdTokenAuthRequest({
    webClientId: GOOGLE_CLIENT_ID,
    androidClientId: GOOGLE_CLIENT_ID,
    iosClientId: GOOGLE_CLIENT_ID,
    selectAccount: true,
    scopes: ['openid', 'profile', 'email'],
  })
}
