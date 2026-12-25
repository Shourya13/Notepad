import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  autoCapitalize?: 'none' | 'sentences';
};

export function SearchBar({ value, onChangeText, placeholder, autoCapitalize }: Props) {
  return (
    <View className="mx-5 mb-3 justify-center">
      <View pointerEvents="none" className="absolute left-4 z-10">
        <Icon name="search" size={18} className="text-muted-foreground" />
      </View>
      <Input
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        className="pl-11 pr-11"
        onChangeText={onChangeText}
        placeholder={placeholder}
        returnKeyType="search"
        value={value}
      />
      {value ? (
        <Pressable
          accessibilityLabel="Clear search"
          hitSlop={10}
          onPress={() => onChangeText('')}
          className="absolute right-3 z-10 h-8 w-8 items-center justify-center rounded-full active:bg-accent">
          <Icon name="x" size={18} className="text-muted-foreground" />
        </Pressable>
      ) : null}
    </View>
  );
}
