import { useEffect, useMemo, useRef } from 'react';
import { Platform, Pressable, ScrollView, TextInput, View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

import { SectionKey } from '../types';

type Props = {
  visible: boolean;
  activeSection: SectionKey;
  noteTitle: string;
  noteBody: string;
  editingNoteId: string | null;
  todoTitle: string;
  editingTodoId: string | null;
  shoppingLabel: string;
  shoppingQuantity: string;
  editingShoppingId: string | null;
  linkUrlInput: string;
  linkDescriptionInput: string;
  linkEditingId: string | null;
  // True while the Add Link sheet was opened from another app's Share menu.
  sharedLink?: boolean;
  setNoteTitle: (value: string) => void;
  setNoteBody: (value: string) => void;
  setTodoTitle: (value: string) => void;
  setShoppingLabel: (value: string) => void;
  setShoppingQuantity: (value: string) => void;
  setLinkUrlInput: (value: string) => void;
  setLinkDescriptionInput: (value: string) => void;
  onClose: () => void;
  onSubmitNote: () => void;
  onSubmitTodo: () => void;
  onSubmitShopping: () => void;
  onSubmitLink: () => void;
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Label>{label}</Label>
      {children}
    </View>
  );
}

export function AddItemModal({
  visible,
  activeSection,
  noteTitle,
  noteBody,
  editingNoteId,
  todoTitle,
  editingTodoId,
  shoppingLabel,
  shoppingQuantity,
  editingShoppingId,
  linkUrlInput,
  linkDescriptionInput,
  linkEditingId,
  sharedLink = false,
  setNoteTitle,
  setNoteBody,
  setTodoTitle,
  setShoppingLabel,
  setShoppingQuantity,
  setLinkUrlInput,
  setLinkDescriptionInput,
  onClose,
  onSubmitNote,
  onSubmitTodo,
  onSubmitShopping,
  onSubmitLink,
}: Props) {
  const modalTitle =
    activeSection === 'notes'
      ? editingNoteId
        ? 'Edit note'
        : 'New note'
      : activeSection === 'todos'
        ? editingTodoId
          ? 'Edit task'
          : 'New task'
        : activeSection === 'shopping'
          ? editingShoppingId
            ? 'Edit item'
            : 'Add item'
          : linkEditingId
            ? 'Edit link'
            : 'Save link';

  const noteTitleRef = useRef<TextInput>(null);
  const todoTitleRef = useRef<TextInput>(null);
  const shoppingLabelRef = useRef<TextInput>(null);
  const linkDescriptionRef = useRef<TextInput>(null);
  const linkUrlRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!visible) return;
    // Delay focus until after the modal is mounted and its entrance animation
    // has begun. This is required on Android for the soft keyboard to open
    // reliably; iOS also benefits from the small delay inside <Modal />.
    const targetRef =
      activeSection === 'notes'
        ? noteTitleRef
        : activeSection === 'todos'
          ? todoTitleRef
          : activeSection === 'shopping'
            ? shoppingLabelRef
            : linkDescriptionRef;
    const timer = setTimeout(() => {
      targetRef.current?.focus();
    }, Platform.OS === 'android' ? 250 : 150);
    return () => clearTimeout(timer);
  }, [visible, activeSection]);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={modalTitle}>
      {activeSection === 'notes' ? (
        <>
          <Field label="Title">
            <Input
              ref={noteTitleRef}
              blurOnSubmit={false}
              onChangeText={setNoteTitle}
              onSubmitEditing={onSubmitNote}
              placeholder="Note title"
              returnKeyType="next"
              value={noteTitle}
            />
          </Field>
          <Field label="Note">
            <Input multiline onChangeText={setNoteBody} placeholder="Write something…" value={noteBody} />
          </Field>
          <SubmitButton label={editingNoteId ? 'Save changes' : 'Add note'} onPress={onSubmitNote} />
        </>
      ) : null}

      {activeSection === 'todos' ? (
        <>
          <Field label="Task">
            <Input
              ref={todoTitleRef}
              onChangeText={setTodoTitle}
              onSubmitEditing={onSubmitTodo}
              placeholder="What needs doing?"
              returnKeyType="done"
              value={todoTitle}
            />
          </Field>
          <SubmitButton label={editingTodoId ? 'Save changes' : 'Add task'} onPress={onSubmitTodo} />
        </>
      ) : null}

      {activeSection === 'shopping' ? (
        <>
          <Field label="Item">
            <Input
              ref={shoppingLabelRef}
              blurOnSubmit={false}
              onChangeText={setShoppingLabel}
              onSubmitEditing={onSubmitShopping}
              placeholder="What do you need?"
              returnKeyType="next"
              value={shoppingLabel}
            />
          </Field>
          <ShoppingQuantityField
            value={shoppingQuantity}
            onChange={setShoppingQuantity}
            onSubmit={onSubmitShopping}
          />
          <SubmitButton label={editingShoppingId ? 'Save changes' : 'Add item'} onPress={onSubmitShopping} />
        </>
      ) : null}

      {activeSection === 'links' ? (
        <>
          {sharedLink ? (
            <View className="flex-row items-center gap-3 rounded-xl bg-secondary p-3">
              <Icon name="share-2" size={18} className="text-secondary-foreground" />
              <Text className="flex-1 text-sm text-secondary-foreground">
                Link received. Add a short description, then save it.
              </Text>
            </View>
          ) : null}
          <Field label="Description">
            <Input
              ref={linkDescriptionRef}
              blurOnSubmit={false}
              onChangeText={setLinkDescriptionInput}
              onSubmitEditing={() => linkUrlRef.current?.focus()}
              placeholder="e.g. Pasta recipe from Sam"
              returnKeyType="next"
              value={linkDescriptionInput}
            />
          </Field>
          <Field label="Link">
            <Input
              ref={linkUrlRef}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              onChangeText={setLinkUrlInput}
              onSubmitEditing={onSubmitLink}
              placeholder="https://example.com"
              returnKeyType="done"
              value={linkUrlInput}
            />
          </Field>
          <SubmitButton label={linkEditingId ? 'Save changes' : 'Save link'} onPress={onSubmitLink} />
        </>
      ) : null}
    </BottomSheet>
  );
}

function SubmitButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Button accessibilityLabel={label} className="mt-1" onPress={onPress}>
      <Text>{label}</Text>
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Shopping quantity field: numeric input + unit chips with a "Custom" option.
// Stores the combined display value (e.g., "2 kg", "1 dozen") in a single
// string field on the parent.
// ---------------------------------------------------------------------------

const PRESET_UNITS = ['', 'pcs', 'g', 'kg', 'ml', 'l', 'pack', 'dozen'] as const;

type ShoppingQuantityFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

function UnitChip({
  label,
  active,
  icon,
  onPress,
}: {
  label: string;
  active?: boolean;
  icon?: 'edit-2';
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      className={cn(
        'h-10 flex-row items-center gap-1.5 rounded-full border px-4',
        active ? 'border-primary bg-primary' : 'border-input bg-card active:bg-accent'
      )}>
      {icon ? <Icon name={icon} size={14} className="text-muted-foreground" /> : null}
      <Text
        className={cn(
          'text-sm',
          active ? 'font-sans-semibold text-primary-foreground' : 'font-sans-medium text-foreground'
        )}>
        {label}
      </Text>
    </Pressable>
  );
}

function ShoppingQuantityField({ value, onChange, onSubmit }: ShoppingQuantityFieldProps) {
  // Parse incoming value into number + unit when possible.
  const parsed = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed) return { num: '', unit: '' as string, custom: false };
    const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
    if (match) {
      const [, num, rest] = match;
      const unit = rest.trim();
      const isPreset = (PRESET_UNITS as readonly string[]).includes(unit);
      return { num, unit, custom: !!unit && !isPreset };
    }
    return { num: '', unit: trimmed, custom: true };
  }, [value]);

  const setCombined = (num: string, unit: string) => {
    const n = num.trim();
    const u = unit.trim();
    if (!n && !u) {
      onChange('');
      return;
    }
    onChange(u ? `${n}${n ? ' ' : ''}${u}`.trim() : n);
  };

  if (parsed.custom) {
    return (
      <Field label="Quantity">
        <View className="flex-row items-center gap-3">
          <Input
            autoFocus
            className="flex-1"
            onChangeText={onChange}
            onSubmitEditing={onSubmit}
            placeholder="e.g. 1 dozen, 2 bunches"
            returnKeyType="done"
            value={value}
          />
          <Button variant="secondary" size="default" onPress={() => onChange('')}>
            <Icon name="sliders" size={16} className="text-secondary-foreground" />
            <Text>Presets</Text>
          </Button>
        </View>
      </Field>
    );
  }

  return (
    <Field label="Quantity">
      <View className="flex-row items-center gap-3">
        <Input
          className="w-24 text-center"
          keyboardType="numeric"
          onChangeText={(t) => setCombined(t, parsed.unit)}
          onSubmitEditing={onSubmit}
          placeholder="Qty"
          returnKeyType="done"
          value={parsed.num}
        />
        <ScrollView
          className="flex-1"
          contentContainerClassName="items-center gap-2 pr-2"
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}>
          {PRESET_UNITS.map((u) => (
            <UnitChip
              key={u || 'none'}
              active={u === parsed.unit}
              label={u === '' ? 'none' : u}
              onPress={() => setCombined(parsed.num, u)}
            />
          ))}
          <UnitChip
            icon="edit-2"
            label="Custom"
            onPress={() => onChange(parsed.num ? `${parsed.num} ` : ' ')}
          />
        </ScrollView>
      </View>
    </Field>
  );
}
