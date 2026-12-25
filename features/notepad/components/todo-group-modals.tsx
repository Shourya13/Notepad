import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// TodoGroupNameModal: used for both creating a new group and renaming an
// existing one. Auto-focuses the title input so the keyboard opens on entry.
// ---------------------------------------------------------------------------

type TodoGroupNameModalProps = {
  visible: boolean;
  mode: 'create' | 'rename';
  initialValue?: string;
  selectionCount?: number;
  onSubmit: (title: string) => void;
  onClose: () => void;
};

export function TodoGroupNameModal({
  visible,
  mode,
  initialValue = '',
  selectionCount,
  onSubmit,
  onClose,
}: TodoGroupNameModalProps) {
  const [title, setTitle] = useState(initialValue);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (visible) {
      setTitle(initialValue);
    }
  }, [visible, initialValue]);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => inputRef.current?.focus(), Platform.OS === 'android' ? 250 : 150);
    return () => clearTimeout(timer);
  }, [visible]);

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit(title.trim());
  };

  const heading = mode === 'create' ? 'Group tasks' : 'Rename group';
  const subheading =
    mode === 'create' && typeof selectionCount === 'number' ? `${selectionCount} selected` : undefined;
  const cta = mode === 'create' ? 'Create group' : 'Save';

  return (
    <BottomSheet visible={visible} onClose={onClose} title={heading} subtitle={subheading}>
      <View className="gap-2">
        <Label>Group name</Label>
        <Input
          ref={inputRef}
          blurOnSubmit={false}
          onChangeText={setTitle}
          onSubmitEditing={handleSubmit}
          placeholder="e.g. Errands"
          returnKeyType="done"
          value={title}
        />
      </View>
      <Button accessibilityLabel={cta} disabled={!title.trim()} onPress={handleSubmit}>
        <Text>{cta}</Text>
      </Button>
    </BottomSheet>
  );
}

// ---------------------------------------------------------------------------
// TodoGroupActionsModal: Rename / Ungroup / Delete + tasks.
// ---------------------------------------------------------------------------

type TodoGroupActionsModalProps = {
  visible: boolean;
  groupTitle: string;
  onRename: () => void;
  onUngroup: () => void;
  onDeleteWithTodos: () => void;
  onClose: () => void;
};

function ActionRow({
  icon,
  title,
  description,
  destructive,
  onPress,
}: {
  icon: IconName;
  title: string;
  description?: string;
  destructive?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={cn(
        'min-h-14 flex-row items-center gap-3.5 rounded-xl border px-4 py-3 active:bg-accent',
        destructive ? 'border-destructive/40' : 'border-border bg-card'
      )}>
      <Icon name={icon} size={20} className={destructive ? 'text-destructive' : 'text-foreground'} />
      <View className="flex-1">
        <Text className={cn('font-sans-medium', destructive && 'text-destructive')}>{title}</Text>
        {description ? (
          <Text className={cn('text-sm', destructive ? 'text-destructive' : 'text-muted-foreground')}>
            {description}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export function TodoGroupActionsModal({
  visible,
  groupTitle,
  onRename,
  onUngroup,
  onDeleteWithTodos,
  onClose,
}: TodoGroupActionsModalProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={groupTitle} subtitle="Group actions">
      <ActionRow icon="edit-2" title="Rename group" onPress={onRename} />
      <ActionRow icon="layers" title="Ungroup" description="Keep tasks, remove the group" onPress={onUngroup} />
      <ActionRow
        destructive
        icon="trash-2"
        title="Delete group and tasks"
        description="This cannot be undone"
        onPress={onDeleteWithTodos}
      />
    </BottomSheet>
  );
}
