import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

import { AppStore } from './types';
import { createEmptyStore, normalizeStore } from './utils';

const STORAGE_KEY = 'notepad-data-v1';
const STORAGE_FILE_URI = FileSystem.documentDirectory
  ? `${FileSystem.documentDirectory}${STORAGE_KEY}.json`
  : null;

const useWebStorage = () =>
  Platform.OS === 'web' && typeof window !== 'undefined' && !!window.localStorage;

export const parseStore = (rawValue: string | null): AppStore => {
  if (!rawValue) {
    return createEmptyStore();
  }

  try {
    return normalizeStore(JSON.parse(rawValue) as Partial<AppStore>);
  } catch {
    return createEmptyStore();
  }
};

export const loadStore = async (): Promise<AppStore> => {
  if (useWebStorage()) {
    return parseStore(window.localStorage.getItem(STORAGE_KEY));
  }

  if (!STORAGE_FILE_URI) {
    return createEmptyStore();
  }

  const info = await FileSystem.getInfoAsync(STORAGE_FILE_URI);
  if (!info.exists) {
    return createEmptyStore();
  }

  return parseStore(await FileSystem.readAsStringAsync(STORAGE_FILE_URI));
};

const writeStore = async (value: AppStore) => {
  const payload = JSON.stringify(value);

  if (useWebStorage()) {
    window.localStorage.setItem(STORAGE_KEY, payload);
    return;
  }

  if (!STORAGE_FILE_URI) {
    return;
  }

  await FileSystem.writeAsStringAsync(STORAGE_FILE_URI, payload);
};

// Writes are chained so two saves can never interleave on disk.
let writeChain: Promise<void> = Promise.resolve();

export const saveStore = (value: AppStore): Promise<void> => {
  const run = () => writeStore(value);
  const result = writeChain.then(run, run);
  writeChain = result.catch(() => undefined);
  return result;
};
