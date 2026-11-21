import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { Spacing } from '@/lib/design-tokens';
import { UiPalette } from '@/lib/themes';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  palette: UiPalette;
  autoCapitalize?: 'none' | 'sentences';
};

// Material search bar: a filled, fully rounded field.
export function SearchBar({ value, onChangeText, placeholder, palette, autoCapitalize }: Props) {
  return (
    <View style={[styles.wrap, { backgroundColor: palette.panel }]}>
      <MaterialIcons color={palette.muted} name="search" size={22} />
      <TextInput
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        returnKeyType="search"
        style={[styles.input, { color: palette.text, fontFamily: Fonts.sans }]}
        value={value}
      />
      {value ? (
        <Pressable accessibilityLabel="Clear search" hitSlop={10} onPress={() => onChangeText('')}>
          <MaterialIcons color={palette.muted} name="close" size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
    height: 52,
    borderRadius: 26,
    paddingHorizontal: Spacing.lg + 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.10), 0px 2px 6px rgba(0, 0, 0, 0.06)',
    elevation: 2,
  },
  input: { flex: 1, fontSize: 16, padding: 0 },
});
