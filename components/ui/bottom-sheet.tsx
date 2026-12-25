import { useEffect, useRef, type ReactNode } from 'react';
import {
  Animated,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

type Props = {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

// Modal bottom sheet: scrim, handle, rounded top corners, title row with a close button.
export function BottomSheet({ visible, onClose, title, subtitle, children }: Props) {
  const insets = useSafeAreaInsets();
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(60)).current;

  useEffect(() => {
    if (!visible) return;
    fade.setValue(0);
    slide.setValue(60);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.spring(slide, { toValue: 0, tension: 80, friction: 12, useNativeDriver: true }),
    ]).start();
  }, [visible, fade, slide]);

  const close = () => {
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

  return (
    <Modal animationType="none" onRequestClose={close} statusBarTranslucent transparent visible={visible}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <Animated.View
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)', opacity: fade }}>
          <Pressable accessibilityLabel="Close" onPress={close} style={{ flex: 1 }} />
          <Animated.View style={{ transform: [{ translateY: slide }] }}>
            <View
              className="max-h-[560px] rounded-t-3xl border-t border-border bg-background px-5 pt-3"
              style={{ paddingBottom: Math.max(24, insets.bottom + 16) }}>
              <View className="mb-3 h-1 w-10 self-center rounded-full bg-input" />
              <View className="mb-3 flex-row items-center">
                <View className="flex-1 gap-0.5">
                  <Text numberOfLines={1} className="font-sans-semibold text-2xl tracking-tight">
                    {title}
                  </Text>
                  {subtitle ? <Text className="text-sm text-muted-foreground">{subtitle}</Text> : null}
                </View>
                <Button accessibilityLabel="Close" variant="ghost" size="icon" className="-mr-2" onPress={close}>
                  <Icon name="x" size={22} />
                </Button>
              </View>
              <ScrollView
                bounces={false}
                contentContainerClassName="gap-4 pb-1"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}>
                {children}
              </ScrollView>
            </View>
          </Animated.View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
