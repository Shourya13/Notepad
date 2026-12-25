import { Pressable, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type Option<T extends string> = { value: T; label: string; icon?: IconName };

type Props<T extends string> = {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
};

// The Reusables "Tabs" look: a muted track with a raised active segment.
export function SegmentedControl<T extends string>({ value, options, onChange }: Props<T>) {
  return (
    <View className="flex-row gap-1 rounded-xl bg-muted p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            className={cn(
              'h-10 flex-1 flex-row items-center justify-center gap-2 rounded-lg',
              active && 'border border-border bg-background shadow-sm shadow-black/10'
            )}>
            {option.icon ? (
              <Icon name={option.icon} size={16} className={active ? 'text-foreground' : 'text-muted-foreground'} />
            ) : null}
            <Text
              className={cn(
                'text-sm',
                active ? 'font-sans-semibold text-foreground' : 'font-sans-medium text-muted-foreground'
              )}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
