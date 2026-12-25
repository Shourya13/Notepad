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

// The last known value, so one failed keystore read can never look like a sign-out.
// undefined = not read yet, null = signed out.
let cache: GoogleSession | null | undefined;

const READ_ATTEMPTS = 3;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const parse = (raw: string | null): GoogleSession | null => {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<GoogleSession>;
    if (typeof parsed.accessToken !== 'string' || typeof parsed.expiresAt !== 'number') {
      return null;
    }
    return parsed as GoogleSession;
  } catch {
    return null;
  }
};

const readRaw = async (): Promise<string | null> => {
  if (isWeb) {
    // Web has no secure storage; sessionStorage keeps the short-lived token to the tab.
    return typeof window !== 'undefined' ? window.sessionStorage.getItem(KEY) : null;
  }
  return SecureStore.getItemAsync(KEY);
};

// Returns null only when there is genuinely no session. If the keystore cannot be read (for
// example right after boot, or while the phone is locked) it retries, and when that still
// fails it returns null WITHOUT caching it, so the next call tries again.
export const loadSession = async (): Promise<GoogleSession | null> => {
  if (cache !== undefined) {
    return cache;
  }
  for (let attempt = 0; attempt < READ_ATTEMPTS; attempt += 1) {
    try {
      cache = parse(await readRaw());
      return cache;
    } catch {
      await wait(150 * (attempt + 1));
    }
  }
  return null;
};

export const saveSession = async (session: GoogleSession): Promise<void> => {
  const raw = JSON.stringify(session);
  cache = session;
  if (isWeb) {
    window.sessionStorage.setItem(KEY, raw);
    return;
  }
  await SecureStore.setItemAsync(KEY, raw);
};

export const clearSession = async (): Promise<void> => {
  cache = null;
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
