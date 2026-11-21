import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type GoogleSession = {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  email?: string;
};

const KEY = 'notepad-google-session';

const isWeb = Platform.OS === 'web';

// Web has no secure storage; sessionStorage keeps the short-lived token to the tab.
export const loadSession = async (): Promise<GoogleSession | null> => {
  try {
    const raw = isWeb
      ? typeof window !== 'undefined'
        ? window.sessionStorage.getItem(KEY)
        : null
      : await SecureStore.getItemAsync(KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<GoogleSession>;
    if (typeof parsed.accessToken !== 'string' || typeof parsed.expiresAt !== 'number') {
      return null;
    }
    return parsed as GoogleSession;
  } catch {
    return null;
  }
};

export const saveSession = async (session: GoogleSession): Promise<void> => {
  const raw = JSON.stringify(session);
  if (isWeb) {
    window.sessionStorage.setItem(KEY, raw);
    return;
  }
  await SecureStore.setItemAsync(KEY, raw);
};

export const clearSession = async (): Promise<void> => {
  try {
    if (isWeb) {
      window.sessionStorage.removeItem(KEY);
      return;
    }
    await SecureStore.deleteItemAsync(KEY);
  } catch {
    // Nothing useful to do if the keystore is unavailable.
  }
};
