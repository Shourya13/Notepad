import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { appFooterStyles as styles } from './app-footer.styles';

import { UiPalette } from '@/lib/themes';

export type FooterKey = 'notes' | 'todos' | 'shopping' | 'links' | 'recipes';

type Props = {
  activeKey: FooterKey;
  palette: UiPalette;
  // Pen colour of each section; the active tab is drawn in its own colour.
  colors: Record<FooterKey, string>;
  // Tonal container colour behind the active icon, per section.
  containers: Record<FooterKey, string>;
  onPress: (key: FooterKey) => void;
};

const meta: Record<FooterKey, { label: string; icon: keyof typeof MaterialIcons.glyphMap }> = {
  notes: { label: 'Notes', icon: 'sticky-note-2' },
  todos: { label: 'To do', icon: 'checklist' },
  shopping: { label: 'Shopping', icon: 'shopping-cart' },
  links: { label: 'Links', icon: 'link' },
  recipes: { label: 'Recipes', icon: 'restaurant-menu' },
};

export function AppFooter({ activeKey, palette, colors, containers, onPress }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.footer,
        { backgroundColor: palette.panel, paddingBottom: 12 + insets.bottom },
      ]}>
      {(Object.keys(meta) as FooterKey[]).map((key) => {
        const active = key === activeKey;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onPress(key)}
            style={styles.item}>
            <View style={[styles.indicator, active ? { backgroundColor: containers[key] } : null]}>
              <MaterialIcons
                color={active ? colors[key] : palette.muted}
                name={meta[key].icon}
                size={24}
              />
            </View>
            <Text style={[styles.label, { color: active ? palette.text : palette.muted }]}>
              {meta[key].label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
