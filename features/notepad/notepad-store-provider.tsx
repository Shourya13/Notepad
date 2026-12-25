import {
  Dispatch,
  ReactNode,
  SetStateAction,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import { loadStore, saveStore } from './storage';
import { AppStore } from './types';
import { createEmptyStore } from './utils';

const SAVE_DEBOUNCE_MS = 400;

type NotepadStoreValue = {
  store: AppStore;
  setStore: Dispatch<SetStateAction<AppStore>>;
  isHydrated: boolean;
  storageError: string | null;
};

const NotepadStoreContext = createContext<NotepadStoreValue | null>(null);

export function NotepadStoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<AppStore>(createEmptyStore);
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const latestStoreRef = useRef(store);
  const persistedStoreRef = useRef<AppStore | null>(null);
  const isHydratedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      let initial: AppStore;
      let error: string | null = null;
      try {
        initial = await loadStore();
      } catch {
        initial = createEmptyStore();
        error = 'Saved data could not be loaded. New changes will still work.';
      }
      if (cancelled) {
        return;
      }
      latestStoreRef.current = initial;
      persistedStoreRef.current = initial;
      isHydratedRef.current = true;
      setStore(initial);
      setStorageError(error);
      setIsHydrated(true);
    };

    void hydrate();

    return () => {
      cancelled = true;
    };
  }, []);

  const flush = useCallback(async () => {
    const pending = latestStoreRef.current;
    if (!isHydratedRef.current || pending === persistedStoreRef.current) {
      return;
    }
    persistedStoreRef.current = pending;
    try {
      await saveStore(pending);
      setStorageError(null);
    } catch {
      persistedStoreRef.current = null;
      setStorageError('Saved data could not be updated. Try again after this change.');
    }
  }, []);

  useEffect(() => {
    latestStoreRef.current = store;
    if (!isHydrated || store === persistedStoreRef.current) {
      return;
    }
    const timer = setTimeout(() => void flush(), SAVE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [flush, isHydrated, store]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        void flush();
      }
    });
    return () => {
      subscription.remove();
      void flush();
    };
  }, [flush]);

  const value = useMemo(
    () => ({ store, setStore, isHydrated, storageError }),
    [store, isHydrated, storageError],
  );

  return <NotepadStoreContext.Provider value={value}>{children}</NotepadStoreContext.Provider>;
}

export function useNotepadStore(): NotepadStoreValue {
  const value = useContext(NotepadStoreContext);
  if (!value) {
    throw new Error('useNotepadStore must be used inside <NotepadStoreProvider>.');
  }
  return value;
}
