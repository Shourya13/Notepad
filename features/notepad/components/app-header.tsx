import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import type { SyncStatus } from '@/features/sync/drive-sync-provider';
import { Spacing } from '@/lib/design-tokens';
import { UiPalette } from '@/lib/themes';

type Props = {
  title: string;
  subtitle: string;
  palette: UiPalette;
  syncStatus: SyncStatus;
  onOpenSync: () => void;
  onOpenThemes: () => void;
};

const syncButton = (status: SyncStatus, palette: UiPalette) => {
  switch (status) {
    case 'signed-out':
      return { icon: 'cloud-upload' as const, dot: null, label: 'Back up to Google Drive' };
    case 'syncing':
      return { icon: null, dot: null, label: 'Syncing with Google Drive' };
    case 'offline':
      return { icon: 'cloud-off' as const, dot: palette.muted, label: 'Offline. Changes will sync later' };
    case 'error':
      return { icon: 'cloud-off' as const, dot: palette.danger, label: 'Sync problem. Open backup settings' };
    default:
      return { icon: 'cloud-done' as const, dot: palette.success, label: 'Synced with Google Drive' };
  }
};

export function AppHeader({ title, subtitle, palette, syncStatus, onOpenSync, onOpenThemes }: Props) {
  const sync = syncButton(syncStatus, palette);

  return (
    <View style={styles.row}>
      <View style={styles.titleWrap}>
        <Text numberOfLines={1} style={[styles.title, { color: palette.text, fontFamily: Fonts.display }]}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: palette.muted, fontFamily: Fonts.sans }]}>{subtitle}</Text>
      </View>

      <Pressable
        accessibilityLabel={sync.label}
        hitSlop={6}
        onPress={onOpenSync}
        style={styles.iconButton}>
        {sync.icon ? (
          <MaterialIcons name={sync.icon} size={24} color={palette.text} />
        ) : (
          <ActivityIndicator size="small" color={palette.accent} />
        )}
        {sync.dot ? (
          <View style={[styles.dot, { backgroundColor: sync.dot, borderColor: palette.background }]} />
        ) : null}
      </Pressable>

      <Pressable
        accessibilityLabel="Appearance"
        hitSlop={6}
        onPress={onOpenThemes}
        style={styles.iconButton}>
        <MaterialIcons name="palette" size={24} color={palette.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.xs,
    paddingLeft: Spacing.xl,
    paddingRight: Spacing.sm,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  titleWrap: { flex: 1, gap: 2 },
  title: { fontSize: 32, lineHeight: 40, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
  },
});
