import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

type Props = {
  title: string;
  subtitle?: string;
  onBack: () => void;
};

// A back button above a large title, left-aligned like the home screen header.
export function ScreenHeader({ title, subtitle, onBack }: Props) {
  return (
    <View className="gap-1 px-5 pb-4 pt-2">
      <Button
        accessibilityLabel="Go back"
        variant="outline"
        size="icon"
        className="mb-3 self-start"
        onPress={onBack}>
        <Icon name="arrow-left" size={20} />
      </Button>
      <Text className="font-sans-bold text-3xl tracking-tight">{title}</Text>
      {subtitle ? <Text className="text-base text-muted-foreground">{subtitle}</Text> : null}
    </View>
  );
}
