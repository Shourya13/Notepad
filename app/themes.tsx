import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/theme';
import { useNotepadStore } from '@/features/notepad/notepad-store-provider';
import { useAppTheme } from '@/hooks/use-app-theme';
import {
    THEME_IDS,
    THEME_MODES,
    ThemeId,
    ThemeMode,
    minimalThemes,
} from '@/lib/themes';

export default function ThemeSettingsScreen() {
  const router = useRouter();
  const { isHydrated } = useNotepadStore();
  const { preferences, palette, isDark, setPreferences } = useAppTheme();

  const setMode = (mode: ThemeMode) => setPreferences({ mode });
  const setTheme = (themeId: ThemeId) => setPreferences({ themeId });


  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]} edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.headerRow}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backButton, { borderColor: palette.border, backgroundColor: palette.panel }]}>
          <MaterialIcons name="arrow-back" size={18} color={palette.text} />
        </Pressable>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.headerTitle, { color: palette.text, fontFamily: Fonts.display }]}>
            Appearance
          </Text>
          <Text style={[styles.headerSubtext, { color: palette.muted, fontFamily: Fonts.sans }]}>
            Pick the paper and ink. Each section keeps its own pen colour.
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>

        {/* Mode selector */}
        <View style={styles.sectionLabel}>
          <Text style={[styles.sectionLabelText, { color: palette.muted, fontFamily: Fonts.mono }]}>
            COLOR MODE
          </Text>
        </View>
        <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.panel }]}>
          <View style={styles.modeRow}>
            {THEME_MODES.map((modeKey) => {
              const active = preferences.mode === modeKey;
              const icons = { system: 'brightness-auto', light: 'light-mode', dark: 'dark-mode' } as const;
              const modeLabel = modeKey === 'system' ? 'Auto' : modeKey === 'light' ? 'Light' : 'Dark';
              return (
                <Pressable
                  key={modeKey}
                  onPress={() => setMode(modeKey)}
                  style={[
                    styles.modeChip,
                    {
                      borderColor: active ? palette.accent : palette.border,
                      backgroundColor: active ? palette.accentSoft : 'transparent',
                    },
                  ]}>
                  <MaterialIcons
                    name={icons[modeKey]}
                    size={16}
                    color={active ? palette.accent : palette.muted}
                  />
                  <Text style={[
                    styles.modeChipText,
                    {
                      color: active ? palette.text : palette.muted,
                      fontFamily: Fonts.sans,
                      fontWeight: active ? '600' : '400',
                    },
                  ]}>
                    {modeLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Theme list */}
        <View style={styles.sectionLabel}>
          <Text style={[styles.sectionLabelText, { color: palette.muted, fontFamily: Fonts.mono }]}>
            PALETTE
          </Text>
        </View>
        <View style={styles.themeList}>
          {THEME_IDS.map((themeId) => {
            const item = minimalThemes[themeId];
            const active = preferences.themeId === themeId;
            const lightSwatch = item.light;
            const darkSwatch = item.dark;

            return (
              <Pressable
                key={themeId}
                onPress={() => setTheme(themeId)}
                style={[
                  styles.themeItem,
                  {
                    borderColor: active ? palette.accent : palette.border,
                    backgroundColor: active ? palette.accentSoft : palette.panel,
                  },
                ]}>
                <View style={styles.themeTopRow}>
                  <View style={styles.themeTitleWrap}>
                    <Text style={[
                      styles.themeTitle,
                      { color: palette.text, fontFamily: Fonts.rounded, fontWeight: active ? '700' : '500' }
                    ]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.themeSubtext, { color: palette.muted, fontFamily: Fonts.sans }]}>
                      {item.subtitle}
                    </Text>
                  </View>
                  {active && (
                    <MaterialIcons name="check-circle" size={20} color={palette.accent} />
                  )}
                </View>

                {/* Light + Dark swatch pair */}
                <View style={styles.swatchPair}>
                  <View style={styles.swatchHalf}>
                    <View style={[styles.swatchDot, { backgroundColor: lightSwatch.background }]} />
                    <View style={[styles.swatchDot, { backgroundColor: lightSwatch.panel }]} />
                    <View style={[styles.swatchDot, styles.swatchDotLarge, { backgroundColor: lightSwatch.accent }]} />
                    <View style={[styles.swatchDot, { backgroundColor: lightSwatch.text }]} />
                  </View>
                  <View style={[styles.swatchDivider, { backgroundColor: palette.border }]} />
                  <View style={styles.swatchHalf}>
                    <View style={[styles.swatchDot, { backgroundColor: darkSwatch.background }]} />
                    <View style={[styles.swatchDot, { backgroundColor: darkSwatch.panel }]} />
                    <View style={[styles.swatchDot, styles.swatchDotLarge, { backgroundColor: darkSwatch.accent }]} />
                    <View style={[styles.swatchDot, { backgroundColor: darkSwatch.text }]} />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {!isHydrated ? (
          <Text style={[styles.loadingText, { color: palette.muted, fontFamily: Fonts.mono }]}>
            Loading...
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 6,
  },
  backButton: {
    width: 38,
    height: 38,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  headerSubtext: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 40,
    gap: 6,
  },
  sectionLabel: {
    paddingHorizontal: 4,
    paddingTop: 14,
    paddingBottom: 6,
  },
  sectionLabelText: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.4,
    fontWeight: '600',
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 6,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  modeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  modeChipText: {
    fontSize: 13,
    lineHeight: 18,
  },
  themeList: {
    gap: 8,
  },
  themeItem: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  themeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeTitleWrap: {
    flex: 1,
    gap: 2,
  },
  themeTitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  themeSubtext: {
    fontSize: 12,
    lineHeight: 16,
    opacity: 0.8,
  },
  swatchPair: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  swatchHalf: {
    flex: 1,
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
  },
  swatchDivider: {
    width: 1,
    height: 20,
    borderRadius: 1,
    opacity: 0.4,
  },
  swatchDot: {
    width: 18,
    height: 18,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.15)',
  },
  swatchDotLarge: {
    width: 26,
    height: 26,
  },
  loadingText: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 16,
    letterSpacing: 0.5,
  },
});
