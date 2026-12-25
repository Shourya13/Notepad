import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as Network from 'expo-network';
import { AppState } from 'react-native';

import {
  createSyncFile,
  downloadSyncFile,
  findSyncFile,
  updateSyncFile,
} from './drive-client';
import { getGoogleAuthConfig } from './google-config';
import {
  SessionExpiredError,
  getAccessToken,
  signInWithGoogle,
  signOutOfGoogle,
} from './google-auth';
import { mergeStores, syncSignature, toSyncPayload } from './merge';
import { loadSession } from './token-storage';

import { useNotepadStore } from '@/features/notepad/notepad-store-provider';
import { AppStore } from '@/features/notepad/types';
import { normalizeStore } from '@/features/notepad/utils';

const CHANGE_SYNC_DEBOUNCE_MS = 2500;
const PULL_INTERVAL_MS = 90_000;
const RETRY_DELAYS_MS = [5_000, 15_000, 60_000, 180_000];

// fetch() rejects with a TypeError when the network is down or unreachable.
const isNetworkError = (error: unknown) =>
  error instanceof TypeError ||
  (error instanceof Error && /network|failed to fetch|timed out/i.test(error.message));

export type SyncStatus = 'signed-out' | 'idle' | 'syncing' | 'offline' | 'error';

type DriveSyncValue = {
  status: SyncStatus;
  email: string | null;
  lastSyncedAt: number | null;
  hasPendingChanges: boolean;
  error: string | null;
  isAvailable: boolean;
  unavailableReason: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
};

const DriveSyncContext = createContext<DriveSyncValue | null>(null);

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong while syncing.';

export function DriveSyncProvider({ children }: { children: ReactNode }) {
  const { store, setStore, isHydrated } = useNotepadStore();

  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const [waitingForRetry, setWaitingForRetry] = useState(false);
  const [hasPendingChanges, setHasPendingChanges] = useState(false);

  const onlineRef = useRef(true);
  const retryAttemptRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const storeRef = useRef<AppStore>(store);
  const signedInRef = useRef(false);
  const hydratedRef = useRef(false);
  const inFlightRef = useRef(false);
  const rerunRef = useRef(false);
  const lastSignatureRef = useRef<string | null>(null);
  const runSyncRef = useRef<() => Promise<void>>(async () => {});

  const authConfig = useMemo(() => getGoogleAuthConfig(), []);

  useEffect(() => {
    storeRef.current = store;
    hydratedRef.current = isHydrated;
    signedInRef.current = signedIn;
  }, [store, isHydrated, signedIn]);

  useEffect(() => {
    let cancelled = false;
    void loadSession().then((session) => {
      if (cancelled || !session) {
        return;
      }
      setEmail(session.email ?? null);
      setSignedIn(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const runSync = useCallback(async () => {
    if (!signedInRef.current || !hydratedRef.current) {
      return;
    }
    // Offline: keep everything local; the network listener re-runs the sync.
    if (!onlineRef.current) {
      return;
    }
    if (inFlightRef.current) {
      rerunRef.current = true;
      return;
    }

    inFlightRef.current = true;
    setSyncing(true);
    setError(null);

    try {
      const fileId = await findSyncFile(getAccessToken);
      const remote = fileId
        ? normalizeStore((await downloadSyncFile(getAccessToken, fileId)) as Partial<AppStore>)
        : null;

      const local = storeRef.current;
      const merged = remote ? mergeStores(local, remote) : local;
      const mergedSignature = syncSignature(merged);

      if (remote && mergedSignature !== syncSignature(local)) {
        setStore((prev) => {
          const next = mergeStores(prev, remote);
          return syncSignature(next) === syncSignature(prev) ? prev : next;
        });
      }

      if (!remote || mergedSignature !== syncSignature(remote)) {
        const payload = toSyncPayload(merged);
        if (fileId) {
          await updateSyncFile(getAccessToken, fileId, payload);
        } else {
          await createSyncFile(getAccessToken, payload);
        }
      }

      lastSignatureRef.current = mergedSignature;
      retryAttemptRef.current = 0;
      setWaitingForRetry(false);
      setHasPendingChanges(syncSignature(storeRef.current) !== mergedSignature);
      setLastSyncedAt(Date.now());
    } catch (caught) {
      if (caught instanceof SessionExpiredError) {
        setSignedIn(false);
        setEmail(null);
        setError(errorMessage(caught));
      } else if (isNetworkError(caught)) {
        // Not a real failure: data stays local and is retried automatically.
        const delay =
          RETRY_DELAYS_MS[Math.min(retryAttemptRef.current, RETRY_DELAYS_MS.length - 1)];
        retryAttemptRef.current += 1;
        setWaitingForRetry(true);
        if (retryTimerRef.current) {
          clearTimeout(retryTimerRef.current);
        }
        retryTimerRef.current = setTimeout(() => void runSyncRef.current(), delay);
      } else {
        setError(errorMessage(caught));
      }
    } finally {
      inFlightRef.current = false;
      setSyncing(false);
      if (rerunRef.current) {
        rerunRef.current = false;
        setTimeout(() => void runSyncRef.current(), 0);
      }
    }
  }, [setStore]);

  useEffect(() => {
    runSyncRef.current = runSync;
  }, [runSync]);

  // Track connectivity. Going back online triggers a sync right away.
  useEffect(() => {
    let cancelled = false;
    const apply = (state: Network.NetworkState) => {
      const nowOnline = state.isConnected !== false && state.isInternetReachable !== false;
      const wasOnline = onlineRef.current;
      onlineRef.current = nowOnline;
      setOnline(nowOnline);
      if (nowOnline && !wasOnline) {
        retryAttemptRef.current = 0;
        void runSyncRef.current();
      }
    };

    void Network.getNetworkStateAsync()
      .then((state) => {
        if (!cancelled) {
          apply(state);
        }
      })
      .catch(() => {});
    const subscription = Network.addNetworkStateListener(apply);

    return () => {
      cancelled = true;
      subscription.remove();
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  // Periodically pull changes made on other devices while signed in.
  useEffect(() => {
    if (!signedIn) {
      return;
    }
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') {
        void runSyncRef.current();
      }
    }, PULL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [signedIn]);

  // Initial sync after sign-in / app start.
  useEffect(() => {
    if (signedIn && isHydrated) {
      void runSync();
    }
  }, [signedIn, isHydrated, runSync]);

  // Push local edits shortly after they happen.
  useEffect(() => {
    if (!signedIn || !isHydrated) {
      return;
    }
    const changed = syncSignature(store) !== lastSignatureRef.current;
    setHasPendingChanges(changed);
    if (!changed) {
      return;
    }
    const timer = setTimeout(() => void runSync(), CHANGE_SYNC_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [store, signedIn, isHydrated, runSync]);

  // Pull changes from other devices when the app comes back to the foreground.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        return;
      }
      // If the keystore could not be read at launch, pick the saved session up now.
      if (!signedInRef.current) {
        void loadSession().then((session) => {
          if (session) {
            setEmail(session.email ?? null);
            setSignedIn(true);
          }
        });
      }
      void runSyncRef.current();
    });
    return () => subscription.remove();
  }, []);

  const signIn = useCallback(async () => {
    setError(null);
    try {
      const session = await signInWithGoogle();
      if (!session) {
        return;
      }
      lastSignatureRef.current = null;
      setEmail(session.email ?? null);
      setSignedIn(true);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }, []);

  const signOut = useCallback(async () => {
    await signOutOfGoogle();
    lastSignatureRef.current = null;
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
    }
    retryAttemptRef.current = 0;
    setWaitingForRetry(false);
    setHasPendingChanges(false);
    setSignedIn(false);
    setEmail(null);
    setLastSyncedAt(null);
    setError(null);
  }, []);

  const syncNow = useCallback(() => runSync(), [runSync]);

  const status: SyncStatus = !signedIn
    ? 'signed-out'
    : !online || waitingForRetry
      ? 'offline'
      : syncing
        ? 'syncing'
        : error
          ? 'error'
          : 'idle';

  const value = useMemo<DriveSyncValue>(
    () => ({
      status,
      email,
      lastSyncedAt,
      hasPendingChanges,
      error,
      isAvailable: authConfig.available,
      unavailableReason: authConfig.available ? null : authConfig.reason,
      signIn,
      signOut,
      syncNow,
    }),
    [status, email, lastSyncedAt, hasPendingChanges, error, authConfig, signIn, signOut, syncNow],
  );

  return <DriveSyncContext.Provider value={value}>{children}</DriveSyncContext.Provider>;
}

export function useDriveSync(): DriveSyncValue {
  const value = useContext(DriveSyncContext);
  if (!value) {
    throw new Error('useDriveSync must be used inside <DriveSyncProvider>.');
  }
  return value;
}
