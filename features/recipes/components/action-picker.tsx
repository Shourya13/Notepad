import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

import { ACTION_CONFIG } from '../action-config';
import { ActionKind } from '../types';

type GroupKey = 'prep' | 'heat' | 'wait' | 'serve';

const ACTION_GROUPS: {
  key: GroupKey;
  title: string;
  actions: ActionKind[];
}[] = [
  { key: 'prep', title: 'Prep', actions: ['chop', 'mix'] },
  { key: 'heat', title: 'Heat', actions: ['saute', 'fry', 'boil', 'simmer', 'bake', 'roast'] },
  { key: 'wait', title: 'Wait', actions: ['rest', 'marinate'] },
  { key: 'serve', title: 'Finish', actions: ['serve'] },
];

type Props = {
  visible: boolean;
  insertIndex: number | null;
  totalSteps: number;
  onClose: () => void;
  onSelect: (action: ActionKind) => void;
  onSwitchToIngredient?: () => void;
};

export function ActionPicker({
  visible,
  insertIndex,
  totalSteps,
  onClose,
  onSelect,
  onSwitchToIngredient,
}: Props) {
  const positionLabel = (() => {
    if (insertIndex == null) return 'Append to end';
    if (insertIndex <= 0) return 'Insert at start';
    if (insertIndex >= totalSteps) return 'Append to end';
    return `Insert at position ${insertIndex + 1}`;
  })();

  const handleSelect = (action: ActionKind) => {
    Haptics.selectionAsync().catch(() => {});
    onSelect(action);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Add action" subtitle={positionLabel}>
      {ACTION_GROUPS.map((group) => (
        <View key={group.key} className="gap-2">
          <Text className="font-sans-medium text-sm text-muted-foreground">{group.title}</Text>
          <View className="flex-row flex-wrap gap-2">
            {group.actions.map((kind) => {
              const meta = ACTION_CONFIG[kind];
              return (
                <Pressable
                  key={kind}
                  accessibilityLabel={`Add ${meta.label} action`}
                  accessibilityRole="button"
                  onPress={() => handleSelect(kind)}
                  className="w-[48.5%] flex-row items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 active:bg-accent">
                  <View className="h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                    <Icon name={meta.icon} size={18} className="text-secondary-foreground" />
                  </View>
                  <View className="flex-1">
                    <Text numberOfLines={1} className="font-sans-medium text-sm">
                      {meta.label}
                    </Text>
                    <Text numberOfLines={1} className="text-xs text-muted-foreground">
                      {meta.defaultMin > 0 ? `about ${meta.defaultMin} min` : 'instant'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      {onSwitchToIngredient ? (
        <Button accessibilityLabel="Switch to add ingredient" variant="secondary" onPress={onSwitchToIngredient}>
          <Icon name="tag" size={18} className="text-secondary-foreground" />
          <Text>Add ingredient instead</Text>
        </Button>
      ) : null}
    </BottomSheet>
  );
}
