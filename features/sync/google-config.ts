import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

export const GOOGLE_SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/drive.appdata',
];

// Must be read as literal `process.env.EXPO_PUBLIC_*` so Expo can inline them.
const ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export type GoogleAuthConfig =
  | { available: true; clientId: string }
  | { available: false; reason: string };

export const getGoogleAuthConfig = (): GoogleAuthConfig => {
  if (Platform.OS === 'android') {
    if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
      return {
        available: false,
        reason: 'Google sign-in does not work in Expo Go. Use a development build or the APK.',
      };
    }
    return ANDROID_CLIENT_ID
      ? { available: true, clientId: ANDROID_CLIENT_ID }
      : { available: false, reason: 'Set EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID and rebuild.' };
  }

  if (Platform.OS === 'web') {
    return WEB_CLIENT_ID
      ? { available: true, clientId: WEB_CLIENT_ID }
      : { available: false, reason: 'Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID and restart the dev server.' };
  }

  return { available: false, reason: 'Google Drive sync is not set up for iOS yet.' };
};

// Browsers lower-case the scheme of the URL Google redirects to, but Android only
// matches lower-case schemes in the manifest. The package name has a capital "N",
// so the redirect must use the lower-case form (also registered in app.json).
export const getNativeRedirectUri = () =>
  `${(Constants.expoConfig?.android?.package ?? '').toLowerCase()}:/oauthredirect`;
