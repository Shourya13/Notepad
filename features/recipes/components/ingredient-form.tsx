import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { createId } from '@/features/notepad/utils';
import { cn } from '@/lib/utils';

import { Ingredient, Unit, UNITS } from '../types';

type Props = {
  visible: boolean;
  initial?: Ingredient | null;
  onClose: () => void;
  onSubmit: (ingredient: Ingredient) => void;
  onSwitchToAction?: () => void;
};

export function IngredientForm({ visible, initial, onClose, onSubmit, onSwitchToAction }: Props) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<Unit | undefined>(undefined);
  const [prep, setPrep] = useState('');

  useEffect(() => {
    if (visible) {
      setName(initial?.name ?? '');
      setQuantity(initial?.quantity != null ? String(initial.quantity) : '');
      setUnit(initial?.unit);
      setPrep(initial?.prep ?? '');
    }
  }, [visible, initial?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const parsedQty = parseFloat(quantity);
    onSubmit({
      id: initial?.id ?? createId(),
      name: trimmedName,
      quantity: Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : undefined,
      unit,
      prep: prep.trim() || undefined,
    });
    if (initial) {
      // Editing: close after save.
      onClose();
    } else {
      // Adding: keep modal open so the user can add another ingredient.
      setName('');
      setQuantity('');
      setUnit(undefined);
      setPrep('');
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={initial ? 'Edit ingredient' : 'Add ingredient'}>
      <View className="gap-2">
        <Label>Ingredient</Label>
        <Input
          autoFocus
          blurOnSubmit={false}
          onChangeText={setName}
          onSubmitEditing={submit}
          placeholder="e.g. onion"
          returnKeyType="done"
          value={name}
        />
      </View>

      <View className="gap-2">
        <Label>Quantity</Label>
        <View className="flex-row items-center gap-3">
          <Input
            className="w-24 text-center"
            keyboardType="numeric"
            onChangeText={setQuantity}
            placeholder="Qty"
            value={quantity}
          />
          <ScrollView
            className="flex-1"
            contentContainerClassName="items-center gap-2 pr-2"
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}>
            {UNITS.map((u) => {
              const active = u === unit;
              return (
                <Pressable
                  key={u}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setUnit(active ? undefined : u)}
                  className={cn(
                    'h-10 items-center justify-center rounded-full border px-4',
                    active ? 'border-primary bg-primary' : 'border-input bg-card active:bg-accent'
                  )}>
                  <Text
                    className={cn(
                      'text-sm',
                      active ? 'font-sans-semibold text-primary-foreground' : 'font-sans-medium text-foreground'
                    )}>
                    {u}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <View className="gap-2">
        <Label>Prep note</Label>
        <Input onChangeText={setPrep} placeholder="Optional, e.g. diced" value={prep} />
      </View>

      <Button onPress={submit}>
        <Text>{initial ? 'Save' : 'Add ingredient'}</Text>
      </Button>

      {onSwitchToAction ? (
        <Button accessibilityLabel="Switch to add action" variant="secondary" onPress={onSwitchToAction}>
          <Icon name="zap" size={18} className="text-secondary-foreground" />
          <Text>Add action instead</Text>
        </Button>
      ) : null}
    </BottomSheet>
  );
}
