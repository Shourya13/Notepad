import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

export type FooterKey = 'notes' | 'todos' | 'shopping' | 'links' | 'recipes';

type Props = {
  activeKey: FooterKey;
  onPress: (key: FooterKey) => void;
};

const TABS: { key: FooterKey; label: string; icon: IconName }[] = [
  { key: 'notes', label: 'Notes', icon: 'file-text' },
  { key: 'todos', label: 'To do', icon: 'check-square' },
  { key: 'shopping', label: 'Shopping', icon: 'shopping-cart' },
  { key: 'links', label: 'Links', icon: 'link' },
  { key: 'recipes', label: 'Recipes', icon: 'book-open' },
];

export function AppFooter({ activeKey, onPress }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-row border-t border-border bg-background px-2 pt-2"
      style={{ paddingBottom: Math.max(8, insets.bottom) }}>
      {TABS.map((tab) => {
        const active = tab.key === activeKey;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onPress(tab.key)}
            className="min-h-[52px] flex-1 items-center justify-center gap-1">
            <View className={cn('h-8 w-14 items-center justify-center rounded-full', active && 'bg-secondary')}>
              <Icon name={tab.icon} size={21} className={active ? 'text-foreground' : 'text-muted-foreground'} />
            </View>
            <Text
              className={cn(
                'text-[11px] leading-4',
                active ? 'font-sans-semibold text-foreground' : 'font-sans-medium text-muted-foreground'
              )}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
