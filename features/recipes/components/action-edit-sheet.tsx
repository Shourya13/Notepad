import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';

import { ACTION_CONFIG } from '../action-config';
import { ActionStep } from '../types';

type Props = {
  visible: boolean;
  step: ActionStep | null;
  onClose: () => void;
  onSave: (patch: Partial<ActionStep>) => void;
  onDelete: () => void;
};

export function ActionEditSheet({ visible, step, onClose, onSave, onDelete }: Props) {
  const [duration, setDuration] = useState('');
  const [temp, setTemp] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (visible && step) {
      setDuration(step.durationMin != null ? String(step.durationMin) : '');
      setTemp(step.tempC != null ? String(step.tempC) : '');
      setNote(step.note ?? '');
    }
  }, [visible, step?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    const parsedDuration = parseInt(duration, 10);
    const parsedTemp = parseInt(temp, 10);
    onSave({
      durationMin: Number.isFinite(parsedDuration) && parsedDuration > 0 ? parsedDuration : undefined,
      tempC: Number.isFinite(parsedTemp) && parsedTemp > 0 ? parsedTemp : undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  const meta = step ? ACTION_CONFIG[step.action] : null;

  return (
    <BottomSheet visible={visible} onClose={onClose} title={meta?.label ?? 'Action'}>
      <View className="flex-row gap-3">
        <View className="flex-1 gap-2">
          <Label>Duration (min)</Label>
          <Input keyboardType="number-pad" onChangeText={setDuration} placeholder="0" value={duration} />
        </View>
        <View className="flex-1 gap-2">
          <Label>Temperature (°C)</Label>
          <Input keyboardType="number-pad" onChangeText={setTemp} placeholder="Optional" value={temp} />
        </View>
      </View>

      <View className="gap-2">
        <Label>Note</Label>
        <Input
          multiline
          className="min-h-24"
          onChangeText={setNote}
          placeholder="Optional"
          value={note}
        />
      </View>

      <View className="flex-row gap-3">
        <Button
          variant="outline"
          onPress={() => {
            onDelete();
            onClose();
          }}>
          <Icon name="trash-2" size={18} className="text-destructive" />
          <Text className="text-destructive">Remove</Text>
        </Button>
        <Button className="flex-1" onPress={submit}>
          <Text>Save</Text>
        </Button>
      </View>
    </BottomSheet>
  );
}
