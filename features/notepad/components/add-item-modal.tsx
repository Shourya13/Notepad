import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useMemo, useRef } from 'react';
import {
    Animated,
    BackHandler,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SectionKey } from '../types';

import { Fonts } from '@/constants/theme';
import { BorderRadius, FontSizes, Spacing } from '@/lib/design-tokens';
import { UiPalette } from '@/lib/themes';
import { addItemModalStyles as styles } from './add-item-modal.styles';

type Props = {
  visible: boolean;
  activeSection: SectionKey;
  // `onAccent` is the readable text colour on top of `accent` (set by the section palette).
  palette: UiPalette & { onAccent?: string };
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

export function AddItemModal({
  visible,
  activeSection,
  palette,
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
    activeSection === 'notes' ? (editingNoteId ? 'Edit note' : 'New note') : activeSection === 'todos'
      ? (editingTodoId ? 'Edit task' : 'New task')
      : activeSection === 'shopping'
        ? editingShoppingId
          ? 'Edit item'
          : 'Add item'
        : linkEditingId
          ? 'Edit link'
          : 'Save link';

  const onAccent = palette.onAccent ?? '#fff';
  const fieldStyle = [styles.input, { color: palette.text, backgroundColor: palette.background }];

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(60)).current;
  const insets = useSafeAreaInsets();

  const noteTitleRef = useRef<TextInput>(null);
  const todoTitleRef = useRef<TextInput>(null);
  const shoppingLabelRef = useRef<TextInput>(null);
  const linkDescriptionRef = useRef<TextInput>(null);
  const linkUrlRef = useRef<TextInput>(null);

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      Keyboard.dismiss();
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  useEffect(() => {
    if (visible) {
      fadeAnim.setValue(0);
      slideAnim.setValue(60);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 80,
          friction: 12,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, slideAnim]);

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
    <Modal animationType="none" onRequestClose={handleClose} statusBarTranslucent transparent visible={visible}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <Animated.View style={[styles.overlay, { backgroundColor: palette.overlay, opacity: fadeAnim }]}>
          <Pressable onPress={handleClose} style={styles.overlayTap} />
          <Animated.View
            style={[
              styles.sheet,
              { backgroundColor: palette.panel },
              { transform: [{ translateY: slideAnim }], paddingBottom: Math.max(24, insets.bottom + 16) },
            ]}
          >
            <View style={styles.handle} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: palette.text }]}>{modalTitle}</Text>
              <Pressable
                accessibilityLabel="Close"
                hitSlop={8}
                onPress={handleClose}
                style={styles.closeButton}>
                <MaterialIcons color={palette.text} name="close" size={18} />
              </Pressable>
            </View>

            {activeSection === 'notes' ? (
              <>
                <TextInput
                  ref={noteTitleRef}
                  blurOnSubmit={false}
                  onChangeText={setNoteTitle}
                  onSubmitEditing={onSubmitNote}
                  placeholder="Note title"
                  placeholderTextColor={palette.muted}
                  returnKeyType="next"
                  style={fieldStyle}
                  value={noteTitle}
                />
                <TextInput
                  multiline
                  onChangeText={setNoteBody}
                  placeholder="Write..."
                  placeholderTextColor={palette.muted}
                  style={[fieldStyle, styles.textArea]}
                  textAlignVertical="top"
                  value={noteBody}
                />
                <Pressable
                  accessibilityLabel={editingNoteId ? 'Save changes' : 'Add note'}
                  onPress={() => {
                    onSubmitNote();
                  }}
                  style={[styles.submitButton, { backgroundColor: palette.accent }]}>
                  <MaterialIcons color={onAccent} name="check" size={30} />
                </Pressable>
              </>
            ) : null}

            {activeSection === 'todos' ? (
              <>
                <TextInput
                  ref={todoTitleRef}
                  onChangeText={setTodoTitle}
                  onSubmitEditing={onSubmitTodo}
                  placeholder="What needs doing?"
                  placeholderTextColor={palette.muted}
                  returnKeyType="done"
                  style={fieldStyle}
                  value={todoTitle}
                />
                <Pressable
                  accessibilityLabel={editingTodoId ? 'Save changes' : 'Add task'}
                  onPress={() => {
                    onSubmitTodo();
                  }}
                  style={[styles.submitButton, { backgroundColor: palette.accent }]}>
                  <MaterialIcons color={onAccent} name="check" size={30} />
                </Pressable>
              </>
            ) : null}

            {activeSection === 'shopping' ? (
              <>
                <TextInput
                  ref={shoppingLabelRef}
                  blurOnSubmit={false}
                  onChangeText={setShoppingLabel}
                  onSubmitEditing={onSubmitShopping}
                  placeholder="What do you need?"
                  placeholderTextColor={palette.muted}
                  returnKeyType="next"
                  style={fieldStyle}
                  value={shoppingLabel}
                />
                <ShoppingQuantityField
                  palette={palette}
                  value={shoppingQuantity}
                  onChange={setShoppingQuantity}
                  onSubmit={onSubmitShopping}
                />
                <Pressable
                  accessibilityLabel={editingShoppingId ? 'Save changes' : 'Add item'}
                  onPress={() => {
                    onSubmitShopping();
                  }}
                  style={[styles.submitButton, { backgroundColor: palette.accent }]}>
                  <MaterialIcons color={onAccent} name="check" size={30} />
                </Pressable>
              </>
            ) : null}

            {activeSection === 'links' ? (
              <>
                {sharedLink ? (
                  <View style={[styles.banner, { backgroundColor: palette.accentSoft }]}>
                    <MaterialIcons color={palette.accent} name="ios-share" size={18} />
                    <Text style={[styles.bannerText, { color: palette.text }]}>
                      Link received. Add a short description, then save it.
                    </Text>
                  </View>
                ) : null}
                <TextInput
                  ref={linkDescriptionRef}
                  blurOnSubmit={false}
                  onChangeText={setLinkDescriptionInput}
                  onSubmitEditing={() => linkUrlRef.current?.focus()}
                  placeholder="Description, e.g. Pasta recipe from Sam"
                  placeholderTextColor={palette.muted}
                  returnKeyType="next"
                  style={fieldStyle}
                  value={linkDescriptionInput}
                />
                <TextInput
                  ref={linkUrlRef}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  onChangeText={setLinkUrlInput}
                  onSubmitEditing={onSubmitLink}
                  placeholder="https://example.com"
                  placeholderTextColor={palette.muted}
                  returnKeyType="done"
                  style={fieldStyle}
                  value={linkUrlInput}
                />
                <Pressable
                  accessibilityLabel={linkEditingId ? 'Save changes' : 'Save link'}
                  onPress={() => {
                    onSubmitLink();
                  }}
                  style={[styles.submitButton, { backgroundColor: palette.accent }]}>
                  <MaterialIcons color={onAccent} name="check" size={30} />
                </Pressable>
              </>
            ) : null}
          </Animated.View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Shopping quantity field: numeric input + unit chips with a "Custom" option.
// Stores the combined display value (e.g., "2 kg", "1 dozen") in a single
// string field on the parent.
// ---------------------------------------------------------------------------

const PRESET_UNITS = ['', 'pcs', 'g', 'kg', 'ml', 'l', 'pack', 'dozen'] as const;

type ShoppingQuantityFieldProps = {
  palette: UiPalette & { onAccent?: string };
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

function ShoppingQuantityField({
  palette,
  value,
  onChange,
  onSubmit,
}: ShoppingQuantityFieldProps) {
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

  const customMode = useRef(parsed.custom);
  customMode.current = parsed.custom;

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
      <View style={modalQtyStyles.customWrap}>
        <TextInput
          autoFocus
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          placeholder="e.g. 1 dozen, 2 bunches"
          placeholderTextColor={palette.muted}
          returnKeyType="done"
          style={[styles.input, modalQtyStyles.customInput, { color: palette.text, backgroundColor: palette.background }]}
          value={value}
        />
        <Pressable
          onPress={() => onChange('')}
          style={[modalQtyStyles.customSwap, { backgroundColor: palette.panelSoft }]}
        >
          <MaterialIcons color={palette.text} name="tune" size={16} />
          <Text style={[modalQtyStyles.customSwapText, { color: palette.text }]}>
            Presets
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={modalQtyStyles.row}>
      <TextInput
        keyboardType="numeric"
        onChangeText={(t) => setCombined(t, parsed.unit)}
        onSubmitEditing={onSubmit}
        placeholder="Qty"
        placeholderTextColor={palette.muted}
        returnKeyType="done"
        style={[styles.input, modalQtyStyles.qtyInput, { color: palette.text, backgroundColor: palette.background }]}
        value={parsed.num}
      />
      <ScrollView
        contentContainerStyle={modalQtyStyles.unitRow}
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        style={modalQtyStyles.unitScroll}
      >
        {PRESET_UNITS.map((u) => {
          const active = u === parsed.unit;
          const label = u === '' ? '—' : u;
          return (
            <Pressable
              key={u || 'none'}
              onPress={() => setCombined(parsed.num, u)}
              style={[
                modalQtyStyles.unitChip,
                {
                  backgroundColor: active ? palette.accent : palette.panelSoft,
                },
              ]}
            >
              <Text
                style={[
                  modalQtyStyles.unitChipText,
                  { color: active ? (palette.onAccent ?? '#fff') : palette.text },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => onChange(parsed.num ? `${parsed.num} ` : ' ')}
          style={[
            modalQtyStyles.unitChip,
            modalQtyStyles.customChip,
            { borderColor: palette.border },
          ]}
        >
          <MaterialIcons color={palette.muted} name="edit" size={14} />
          <Text style={[modalQtyStyles.unitChipText, { color: palette.muted }]}>
            Custom
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const modalQtyStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyInput: {
    width: 84,
    textAlign: 'center',
  },
  unitScroll: {
    flex: 1,
  },
  unitRow: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: Spacing.sm,
    alignItems: 'center',
  },
  unitChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: BorderRadius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  customChip: {
    borderWidth: 1,
  },
  unitChipText: {
    fontSize: FontSizes.xs + 1,
    fontFamily: Fonts.mono,
    letterSpacing: 0.3,
  },
  customWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customInput: {
    flex: 1,
  },
  customSwap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: BorderRadius.sm,
  },
  customSwapText: {
    fontSize: FontSizes.xs + 1,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
  },
});
