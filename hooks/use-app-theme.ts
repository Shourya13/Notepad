import { useCallback } from 'react';

import { useNotepadStore } from '@/features/notepad/notepad-store-provider';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemePreferences, minimalThemes, resolveThemeMode } from '@/lib/themes';

export function useAppTheme() {
  const systemColorScheme = useColorScheme();
  const { store, setStore } = useNotepadStore();

  const preferences = store.preferences;
  const resolvedMode = resolveThemeMode(preferences.mode, systemColorScheme);
  const activeTheme = minimalThemes[preferences.themeId];

  const setPreferences = useCallback(
    (patch: Partial<ThemePreferences>) => {
      setStore((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));
    },
    [setStore],
  );

  return {
    preferences,
    activeTheme,
    palette: activeTheme[resolvedMode],
    isDark: resolvedMode === 'dark',
    setPreferences,
  };
}
