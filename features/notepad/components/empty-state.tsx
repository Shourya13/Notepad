import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { Spacing } from '@/lib/design-tokens';
import { UiPalette } from '@/lib/themes';

type Props = {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  hint?: string;
  palette: UiPalette;
};

export function EmptyState({ icon, title, hint, palette }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={[styles.circle, { backgroundColor: palette.accentSoft }]}>
        <MaterialIcons name={icon} size={40} color={palette.accent} />
      </View>
      <Text style={[styles.title, { color: palette.text, fontFamily: Fonts.display }]}>{title}</Text>
      {hint ? (
        <Text style={[styles.hint, { color: palette.muted, fontFamily: Fonts.sans }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xxxl,
    paddingTop: Spacing.huge + Spacing.xl,
    gap: Spacing.sm,
  },
  circle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  title: { fontSize: 20, lineHeight: 28, textAlign: 'center' },
  hint: { fontSize: 14, lineHeight: 21, textAlign: 'center', maxWidth: 280 },
});
