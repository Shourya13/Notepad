import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, Switch, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/text';
import { ScreenHeader } from '@/features/navigation/screen-header';
import { useNotepadStore } from '@/features/notepad/notepad-store-provider';
import { useAppTheme } from '@/hooks/use-app-theme';
import { THEME_IDS, THEME_SPECS, ThemeId, ThemeMode, buildTokens, toColor } from '@/lib/themes';
import { cn } from '@/lib/utils';

const GUTTER = 20;
const GAP = 12;

// A miniature of the real home screen drawn with a theme's own colours, so a theme is chosen by seeing it.
function ThemePreview({ themeId, isDark, pureBlack }: { themeId: ThemeId; isDark: boolean; pureBlack: boolean }) {
  const t = buildTokens(themeId, isDark, pureBlack);
  const c = (name: keyof typeof t) => toColor(t[name]);

  return (
    <View style={{ height: 148, backgroundColor: c('background'), padding: 10 }}>
      <Text
        style={{ color: c('foreground'), fontSize: 15, lineHeight: 19, marginBottom: 6 }}
        className="font-sans-bold">
        Notes
      </Text>
      <View
        style={{
          height: 16,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: c('input'),
          backgroundColor: c('card'),
          marginBottom: 6,
        }}
      />
      {[0.62, 0.44].map((width, index) => (
        <View
          key={width}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            height: 26,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: c('border'),
            backgroundColor: c('card'),
            paddingHorizontal: 7,
            marginBottom: 5,
          }}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 3,
              borderWidth: 1.5,
              borderColor: index === 0 ? c('primary') : c('muted-foreground'),
              backgroundColor: index === 0 ? c('primary') : 'transparent',
            }}
          />
          <View style={{ height: 4, width: `${width * 100}%`, borderRadius: 2, backgroundColor: c('foreground') }} />
        </View>
      ))}
      <View
        style={{
          position: 'absolute',
          right: 10,
          bottom: 26,
          width: 34,
          height: 22,
          borderRadius: 11,
          backgroundColor: c('primary'),
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 20,
          borderTopWidth: 1,
          borderTopColor: c('border'),
          backgroundColor: c('background'),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingHorizontal: 12,
        }}>
        <View style={{ width: 24, height: 10, borderRadius: 5, backgroundColor: c('secondary') }} />
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c('muted-foreground'), opacity: 0.6 }} />
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c('muted-foreground'), opacity: 0.6 }} />
      </View>
    </View>
  );
}

export default function ThemeSettingsScreen() {
  const router = useRouter();
  const { isHydrated } = useNotepadStore();
  const { preferences, isDark, colors, setPreferences } = useAppTheme();
  const { width } = useWindowDimensions();
  const tileWidth = Math.floor((width - GUTTER * 2 - GAP) / 2);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScreenHeader
        title="Appearance"
        subtitle="Choose a colour and a brightness. Every section uses the same colours."
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerClassName="px-5 pb-12 pt-2"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Text className="mb-3 font-sans-semibold text-base">Brightness</Text>
        <SegmentedControl<ThemeMode>
          value={preferences.mode}
          onChange={(mode) => setPreferences({ mode })}
          options={[
            { value: 'system', label: 'Auto', icon: 'smartphone' },
            { value: 'light', label: 'Light', icon: 'sun' },
            { value: 'dark', label: 'Dark', icon: 'moon' },
          ]}
        />

        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: preferences.pureBlack }}
          onPress={() => setPreferences({ pureBlack: !preferences.pureBlack })}
          className="mt-3 min-h-16 flex-row items-center gap-4 rounded-2xl border border-border bg-card px-4 py-3">
          <View className="flex-1">
            <Text className="font-sans-medium">Pure black in dark mode</Text>
            <Text className="text-sm text-muted-foreground">Saves battery on OLED screens</Text>
          </View>
          <Switch
            value={preferences.pureBlack}
            onValueChange={(pureBlack) => setPreferences({ pureBlack })}
            trackColor={{ false: colors.input, true: colors.primary }}
            thumbColor={colors.background}
          />
        </Pressable>

        <Text className="mb-3 mt-7 font-sans-semibold text-base">Colour</Text>
        <View className="flex-row flex-wrap" style={{ columnGap: GAP, rowGap: 20 }}>
          {THEME_IDS.map((themeId) => {
            const spec = THEME_SPECS[themeId];
            const active = preferences.themeId === themeId;
            return (
              <Pressable
                key={themeId}
                accessibilityRole="radio"
                accessibilityLabel={`${spec.title}, ${spec.subtitle}`}
                accessibilityState={{ selected: active }}
                onPress={() => setPreferences({ themeId })}
                style={{ width: tileWidth }}
                className="gap-2.5 active:opacity-80">
                <View
                  className={cn(
                    'overflow-hidden rounded-2xl',
                    active ? 'border-2 border-primary' : 'border border-border'
                  )}>
                  <ThemePreview themeId={themeId} isDark={isDark} pureBlack={preferences.pureBlack} />
                  {active ? (
                    <View className="absolute right-2 top-2 h-6 w-6 items-center justify-center rounded-full bg-primary">
                      <Icon name="check" size={14} className="text-primary-foreground" />
                    </View>
                  ) : null}
                </View>
                <View className="px-0.5">
                  <Text className="font-sans-semibold text-sm">{spec.title}</Text>
                  <Text className="text-xs text-muted-foreground">{spec.subtitle}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {!isHydrated ? <Text className="mt-4 text-center text-sm text-muted-foreground">Loading…</Text> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
