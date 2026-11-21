import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Haptics from 'expo-haptics';
import { useCallback, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';

import { Fonts } from '@/constants/theme';
import { Spacing } from '@/lib/design-tokens';
import { SectionPalette } from '@/lib/section-colors';
import { UiPalette } from '@/lib/themes';

// A ruled row on the page: swipe left to delete, swipe right to mark done.
// (File and export keep their original names; the look is a list row, not a card.)
interface SwipeableCardProps {
  id: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  iconColor?: string;
  // Short text shown in a rounded square instead of an icon (e.g. a site's first letter).
  leadingText?: string;
  title: string;
  subtitle?: string;
  subtitleLines?: number;
  // Use the serif display face for the title (notes, recipes).
  serifTitle?: boolean;
  timestamp?: string;
  // Replaces the timestamp on the right (e.g. a shopping quantity).
  meta?: string;
  palette: UiPalette | SectionPalette;
  isDone?: boolean;
  onPress: () => void;
  onLeftSwipe: () => void; // swipe left → delete
  onRightSwipe?: () => void; // swipe right → mark done
  showDoneAction?: boolean;
  onLongPress?: () => void;
  selectionMode?: boolean;
  selected?: boolean;
  // When set, the leading mark is a checkbox that calls this on tap.
  onCheckPress?: () => void;
  trailingAction?: {
    icon: keyof typeof MaterialIcons.glyphMap;
    accessibilityLabel: string;
    onPress: () => void;
  };
}

const SWIPE_THRESHOLD = 76;
const SWIPE_THRESHOLD_RATIO = 0.35; // 35% of row width

export function SwipeableCard({
  icon,
  iconColor,
  leadingText,
  title,
  subtitle,
  subtitleLines = 1,
  serifTitle = false,
  timestamp,
  meta,
  palette,
  isDone = false,
  onPress,
  onLeftSwipe,
  onRightSwipe,
  showDoneAction = false,
  onLongPress,
  selectionMode = false,
  selected = false,
  onCheckPress,
  trailingAction,
}: SwipeableCardProps) {
  const onAccent = (palette as SectionPalette).onAccent ?? '#fff';
  const translateX = useRef(new Animated.Value(0)).current;
  const thresholdFired = useRef(false);
  const isSwiping = useRef(false);
  const swipeDistance = useRef(0);
  const cardWidthRef = useRef(0);

  const getThreshold = () => {
    const ratioBased = cardWidthRef.current * SWIPE_THRESHOLD_RATIO;
    return Math.max(SWIPE_THRESHOLD, ratioBased);
  };

  // Scale action icons as the user drags
  const deleteScale = translateX.interpolate({
    inputRange: [-SWIPE_THRESHOLD * 1.4, -SWIPE_THRESHOLD, -24, 0],
    outputRange: [1.25, 1.0, 0.65, 0.5],
    extrapolate: 'clamp',
  });

  const doneScale = translateX.interpolate({
    inputRange: [0, 24, SWIPE_THRESHOLD, SWIPE_THRESHOLD * 1.4],
    outputRange: [0.5, 0.65, 1.0, 1.25],
    extrapolate: 'clamp',
  });

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const tx = event.nativeEvent.translationX as number;
        swipeDistance.current = tx;
        if (Math.abs(tx) > 4) {
          isSwiping.current = true;
        }
        const threshold = getThreshold();
        const crossed = tx < -threshold || (showDoneAction && tx > threshold);
        if (crossed && !thresholdFired.current) {
          thresholdFired.current = true;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        } else if (!crossed) {
          thresholdFired.current = false;
        }
      },
    }
  );

  const fireAndSnapBack = useCallback(
    (onComplete: () => void) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      Animated.spring(translateX, {
        toValue: 0,
        tension: 110,
        friction: 12,
        useNativeDriver: false,
      }).start();
      onComplete();
    },
    [translateX],
  );

  const snapBack = useCallback(() => {
    Animated.spring(translateX, {
      toValue: 0,
      tension: 110,
      friction: 12,
      useNativeDriver: false,
    }).start();
  }, [translateX]);

  const onHandlerStateChange = useCallback(
    (event: any) => {
      const { state, translationX: tx } = event.nativeEvent;
      if (state === State.BEGAN) {
        isSwiping.current = false;
        swipeDistance.current = 0;
      }
      if (state === State.END || state === State.CANCELLED || state === State.FAILED) {
        thresholdFired.current = false;
        isSwiping.current = false;
        swipeDistance.current = 0;
        const threshold = getThreshold();
        if (tx < -threshold) {
          fireAndSnapBack(onLeftSwipe);
        } else if (tx > threshold && showDoneAction && onRightSwipe) {
          fireAndSnapBack(onRightSwipe);
        } else {
          snapBack();
        }
      }
    },
    [fireAndSnapBack, snapBack, onLeftSwipe, onRightSwipe, showDoneAction]
  );

  const handlePress = useCallback(() => {
    if (isSwiping.current || Math.abs(swipeDistance.current) > 4) {
      return;
    }
    onPress();
  }, [onPress]);

  const rightText = meta ?? timestamp;

  return (
    <View style={[styles.shadow, { backgroundColor: palette.panel }]}>
    <View style={styles.container}>
      {/* Left background — Done/Undo (revealed on right swipe) */}
      {showDoneAction && (
        <View
          style={[
            styles.actionBg,
            styles.actionBgLeft,
            { backgroundColor: isDone ? palette.muted : palette.success },
          ]}
        >
          <Animated.View style={{ transform: [{ scale: doneScale }] }}>
            <MaterialIcons name={isDone ? 'undo' : 'check'} size={28} color="#fff" />
          </Animated.View>
        </View>
      )}

      {/* Right background — Delete (revealed on left swipe) */}
      <View style={[styles.actionBg, styles.actionBgRight, { backgroundColor: palette.danger }]}>
        <Animated.View style={{ transform: [{ scale: deleteScale }] }}>
          <MaterialIcons name="delete-outline" size={28} color="#fff" />
        </Animated.View>
      </View>

      <PanGestureHandler
        enabled={!selectionMode}
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
        activeOffsetX={[-8, 8]}
        failOffsetY={[-18, 18]}
      >
        <Animated.View
          onLayout={(e) => {
            cardWidthRef.current = e.nativeEvent.layout.width;
          }}
          style={[
            styles.row,
            {
              backgroundColor: selected ? palette.accentSoft : palette.panel,
              transform: [{ translateX }],
            },
          ]}
        >
          <Pressable
            onPress={handlePress}
            onLongPress={onLongPress}
            delayLongPress={280}
            style={styles.pressable}
            android_ripple={{ color: palette.border }}>
            <View style={styles.content}>
              {/* Leading mark: checkbox, monogram or icon. Rows without one get a pen-colour flag. */}
              {onCheckPress ? (
                <Pressable
                  accessibilityLabel={isDone ? 'Mark as not done' : 'Mark as done'}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isDone }}
                  disabled={selectionMode}
                  hitSlop={10}
                  onPress={onCheckPress}
                  style={[
                    styles.checkbox,
                    {
                      borderColor: isDone ? palette.accent : palette.muted,
                      backgroundColor: isDone ? palette.accent : 'transparent',
                    },
                  ]}>
                  {isDone ? <MaterialIcons name="check" size={16} color={onAccent} /> : null}
                </Pressable>
              ) : leadingText ? (
                <View style={[styles.monogram, { backgroundColor: palette.accentSoft }]}>
                  <Text style={[styles.monogramText, { color: palette.accent, fontFamily: Fonts.rounded }]}>
                    {leadingText}
                  </Text>
                </View>
              ) : icon ? (
                <View style={[styles.monogram, { backgroundColor: palette.accentSoft }]}>
                  <MaterialIcons name={icon} size={20} color={iconColor ?? palette.accent} />
                </View>
              ) : null}

              <View style={styles.textBlock}>
                <View style={styles.titleRow}>
                  <Text
                    style={[
                      styles.title,
                      serifTitle ? styles.titleSerif : null,
                      {
                        color: palette.text,
                        fontFamily: serifTitle ? Fonts.display : Fonts.rounded,
                        textDecorationLine: isDone ? 'line-through' : 'none',
                        opacity: isDone ? 0.45 : 1,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {title}
                  </Text>
                  {rightText ? (
                    <Text
                      style={[
                        styles.meta,
                        meta
                          ? { color: palette.text, fontFamily: Fonts.rounded }
                          : { color: palette.muted, fontFamily: Fonts.sans },
                      ]}
                      numberOfLines={1}
                    >
                      {rightText}
                    </Text>
                  ) : null}
                </View>
                {subtitle ? (
                  <Text
                    style={[styles.subtitle, { color: palette.muted, fontFamily: Fonts.sans }]}
                    numberOfLines={subtitleLines}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </View>

              {selectionMode ? (
                <MaterialIcons
                  name={selected ? 'check-circle' : 'radio-button-unchecked'}
                  size={24}
                  color={selected ? palette.accent : palette.muted}
                />
              ) : trailingAction ? (
                <Pressable
                  accessibilityLabel={trailingAction.accessibilityLabel}
                  hitSlop={8}
                  onPress={trailingAction.onPress}
                  style={styles.trailingButton}
                  android_ripple={{ color: palette.border, borderless: true }}
                >
                  <MaterialIcons name={trailingAction.icon} size={20} color={palette.muted} />
                </Pressable>
              ) : null}
            </View>
          </Pressable>
        </Animated.View>
      </PanGestureHandler>
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Outer view carries the elevation; the inner one clips the swipe actions to the rounded corners.
  shadow: {
    borderRadius: 18,
    boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.10), 0px 2px 6px rgba(0, 0, 0, 0.08)',
    elevation: 2,
  },
  container: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  actionBg: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl + 4,
  },
  actionBgLeft: {
    left: 0,
    justifyContent: 'flex-start',
  },
  actionBgRight: {
    right: 0,
    justifyContent: 'flex-end',
  },
  row: {},
  pressable: {
    flex: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 4,
    gap: Spacing.md + 2,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  monogram: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  monogramText: {
    fontSize: 18,
    lineHeight: 24,
    textTransform: 'uppercase',
  },
  textBlock: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
  },
  titleSerif: {
    fontSize: 17,
    lineHeight: 24,
  },
  meta: {
    fontSize: 12,
    lineHeight: 16,
    flexShrink: 0,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  trailingButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
