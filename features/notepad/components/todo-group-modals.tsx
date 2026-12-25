import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    BackHandler,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/theme';
import { BorderRadius, FontSizes, Spacing } from '@/lib/design-tokens';
import { UiPalette } from '@/lib/themes';

// ---------------------------------------------------------------------------
// TodoGroupNameModal — used for both creating a new group and renaming an
// existing one. Auto-focuses the title input so the keyboard opens on entry.
// ---------------------------------------------------------------------------

type TodoGroupNameModalProps = {
  visible: boolean;
  palette: UiPalette;
  mode: 'create' | 'rename';
  initialValue?: string;
  selectionCount?: number;
  onSubmit: (title: string) => void;
  onClose: () => void;
};

export function TodoGroupNameModal({
  visible,
  palette,
  mode,
  initialValue = '',
  selectionCount,
  onSubmit,
  onClose,
}: TodoGroupNameModalProps) {
  const [title, setTitle] = useState(initialValue);
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(60)).current;

  useEffect(() => {
    if (visible) {
      setTitle(initialValue);
    }
  }, [visible, initialValue]);

  useEffect(() => {
    if (!visible) return;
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

    const timer = setTimeout(
      () => inputRef.current?.focus(),
      Platform.OS === 'android' ? 250 : 150,
    );
    return () => clearTimeout(timer);
  }, [visible, fadeAnim, slideAnim]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      Keyboard.dismiss();
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit(title.trim());
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  const heading = mode === 'create' ? 'Group tasks' : 'Rename group';
  const subheading =
    mode === 'create' && typeof selectionCount === 'number'
      ? `${selectionCount} selected`
      : null;
  const cta = mode === 'create' ? 'Create group' : 'Save';

  return (
    <Modal
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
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
              {
                transform: [{ translateY: slideAnim }],
                paddingBottom: Math.max(24, insets.bottom + 16),
              },
            ]}
          >
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: palette.text }]}>{heading}</Text>
                {subheading ? (
                  <Text style={[styles.subtitle, { color: palette.muted }]}>{subheading}</Text>
                ) : null}
              </View>
              <Pressable
                onPress={handleClose}
                style={[styles.closeButton, { backgroundColor: palette.panelSoft }]}
              >
                <MaterialIcons color={palette.text} name="close" size={18} />
              </Pressable>
            </View>

            <TextInput
              ref={inputRef}
              blurOnSubmit={false}
              onChangeText={setTitle}
              onSubmitEditing={handleSubmit}
              placeholder="Group name"
              placeholderTextColor={palette.muted}
              returnKeyType="done"
              style={[styles.input, { color: palette.text, backgroundColor: palette.panelSoft }]}
              value={title}
            />

            <Pressable
              accessibilityLabel={cta}
              onPress={handleSubmit}
              style={[
                styles.submitButton,
                { backgroundColor: palette.accent, opacity: title.trim() ? 1 : 0.5 },
              ]}
              disabled={!title.trim()}
            >
              <MaterialIcons
                color={(palette as { onAccent?: string }).onAccent ?? '#fff'}
                name="check"
                size={30}
              />
            </Pressable>
          </Animated.View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// TodoGroupActionsModal — Rename / Ungroup / Delete + tasks.
// ---------------------------------------------------------------------------

type TodoGroupActionsModalProps = {
  visible: boolean;
  palette: UiPalette;
  groupTitle: string;
  onRename: () => void;
  onUngroup: () => void;
  onDeleteWithTodos: () => void;
  onClose: () => void;
};

export function TodoGroupActionsModal({
  visible,
  palette,
  groupTitle,
  onRename,
  onUngroup,
  onDeleteWithTodos,
  onClose,
}: TodoGroupActionsModalProps) {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(60)).current;

  useEffect(() => {
    if (!visible) return;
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
  }, [visible, fadeAnim, slideAnim]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  return (
    <Modal
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <Animated.View style={[styles.overlay, { backgroundColor: palette.overlay, opacity: fadeAnim }]}>
        <Pressable onPress={onClose} style={styles.overlayTap} />
        <Animated.View
          style={[
            styles.sheet,
            { backgroundColor: palette.panel },
            {
              transform: [{ translateY: slideAnim }],
              paddingBottom: Math.max(24, insets.bottom + 16),
            },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: palette.text }]} numberOfLines={1}>
                {groupTitle}
              </Text>
              <Text style={[styles.subtitle, { color: palette.muted }]}>Group actions</Text>
            </View>
            <Pressable onPress={onClose} style={[styles.closeButton, { backgroundColor: palette.panelSoft }]}>
              <MaterialIcons color={palette.text} name="close" size={18} />
            </Pressable>
          </View>

          <Pressable
            onPress={onRename}
            style={[styles.actionRow, { backgroundColor: palette.panelSoft }]}
            android_ripple={{ color: palette.border }}
          >
            <MaterialIcons color={palette.text} name="edit" size={20} />
            <Text style={[styles.actionText, { color: palette.text }]}>Rename group</Text>
          </Pressable>

          <Pressable
            onPress={onUngroup}
            style={[styles.actionRow, { backgroundColor: palette.panelSoft }]}
            android_ripple={{ color: palette.border }}
          >
            <MaterialIcons color={palette.text} name="layers-clear" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: palette.text }]}>Ungroup</Text>
              <Text style={[styles.actionSub, { color: palette.muted }]}>Keep tasks, remove the group</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={onDeleteWithTodos}
            style={[styles.actionRow, { backgroundColor: palette.dangerSoft }]}
            android_ripple={{ color: palette.border }}
          >
            <MaterialIcons color={palette.danger} name="delete" size={20} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: palette.danger }]}>Delete group and tasks</Text>
              <Text style={[styles.actionSub, { color: palette.danger }]}>This cannot be undone</Text>
            </View>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayTap: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.sm,
    opacity: 0.25,
    backgroundColor: '#888',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSizes.xl,
    lineHeight: 28,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.sans,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: FontSizes.base,
    lineHeight: 22,
    fontFamily: Fonts.sans,
  },
  submitButton: {
    alignSelf: 'flex-end',
    marginTop: Spacing.xs,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontSize: FontSizes.base,
    lineHeight: 22,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 0.2,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  actionText: {
    fontSize: FontSizes.base,
    lineHeight: 22,
    fontFamily: Fonts.rounded,
    fontWeight: '500',
  },
  actionSub: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: Fonts.sans,
    opacity: 0.8,
  },
});
