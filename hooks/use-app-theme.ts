import { vars } from 'nativewind';
import { useCallback, useMemo } from 'react';

import { useNotepadStore } from '@/features/notepad/notepad-store-provider';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  ThemePreferences,
  buildTokens,
  resolveThemeMode,
  toColor,
  toCssVars,
} from '@/lib/themes';

export function useAppTheme() {
  const systemColorScheme = useColorScheme();
  const { store, setStore } = useNotepadStore();

  const preferences = store.preferences;
  const isDark = resolveThemeMode(preferences.mode, systemColorScheme) === 'dark';

  const tokens = useMemo(
    () => buildTokens(preferences.themeId, isDark, preferences.pureBlack),
    [preferences.themeId, preferences.pureBlack, isDark],
  );

  // Applied once at the root; every class name below it reads these variables.
  const themeStyle = useMemo(() => vars(toCssVars(tokens)), [tokens]);

  // For the few places that cannot use a class name (placeholder colour, native switch, status bar).
  const colors = useMemo(
    () => ({
      background: toColor(tokens.background),
      foreground: toColor(tokens.foreground),
      card: toColor(tokens.card),
      primary: toColor(tokens.primary),
      primaryForeground: toColor(tokens['primary-foreground']),
      muted: toColor(tokens.muted),
      mutedForeground: toColor(tokens['muted-foreground']),
      border: toColor(tokens.border),
      input: toColor(tokens.input),
      destructive: toColor(tokens.destructive),
      destructiveForeground: toColor(tokens['destructive-foreground']),
    }),
    [tokens],
  );

  const setPreferences = useCallback(
    (patch: Partial<ThemePreferences>) => {
      setStore((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));
    },
    [setStore],
  );

  return { preferences, isDark, tokens, themeStyle, colors, setPreferences };
}
