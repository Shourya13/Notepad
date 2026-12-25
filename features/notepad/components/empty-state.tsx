import { View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

type Props = {
  icon: IconName;
  title: string;
  hint?: string;
};

export function EmptyState({ icon, title, hint }: Props) {
  return (
    <View className="items-center gap-2 px-8 pt-16">
      <View className="mb-3 h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card">
        <Icon name={icon} size={26} className="text-muted-foreground" />
      </View>
      <Text className="text-center font-sans-semibold text-xl">{title}</Text>
      {hint ? <Text className="max-w-xs text-center text-base text-muted-foreground">{hint}</Text> : null}
    </View>
  );
}
