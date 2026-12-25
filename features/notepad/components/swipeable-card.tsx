import * as Haptics from 'expo-haptics';
import { useCallback, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

// A rounded list row: swipe left to delete, swipe right to mark done.
// (File and export keep their original names.)
interface SwipeableCardProps {
  id: string;
  // Short text shown in a rounded tile (e.g. a site's first letter).
  leadingText?: string;
  title: string;
  subtitle?: string;
  subtitleLines?: number;
  // Heavier title for items that open into their own page (notes, recipes).
  prominent?: boolean;
  timestamp?: string;
  // Shown as a badge instead of the timestamp (e.g. a shopping quantity).
  meta?: string;
  // Shows a chevron for items that open a page.
  showChevron?: boolean;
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
    icon: IconName;
    accessibilityLabel: string;
    onPress: () => void;
  };
}

const SWIPE_THRESHOLD = 76;
const SWIPE_THRESHOLD_RATIO = 0.35; // 35% of row width

export function SwipeableCard({
  leadingText,
  title,
  subtitle,
  subtitleLines = 1,
  prominent = false,
  timestamp,
  meta,
  showChevron = false,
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

  return (
    <View className="mx-5 mb-2.5">
      <View className="overflow-hidden rounded-2xl">
        {/* Left background: Done/Undo (revealed on right swipe) */}
        {showDoneAction && (
          <View
            className={cn(
              'absolute inset-y-0 left-0 w-1/2 flex-row items-center justify-start pl-6',
              isDone ? 'bg-muted' : 'bg-primary'
            )}>
            <Animated.View style={{ transform: [{ scale: doneScale }] }}>
              <Icon
                name={isDone ? 'rotate-ccw' : 'check'}
                size={24}
                className={isDone ? 'text-foreground' : 'text-primary-foreground'}
              />
            </Animated.View>
          </View>
        )}

        {/* Right background: Delete (revealed on left swipe) */}
        <View className="absolute inset-y-0 right-0 w-1/2 flex-row items-center justify-end bg-destructive pr-6">
          <Animated.View style={{ transform: [{ scale: deleteScale }] }}>
            <Icon name="trash-2" size={24} className="text-destructive-foreground" />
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
            style={{ transform: [{ translateX }] }}
          >
            <Pressable
              onPress={handlePress}
              onLongPress={onLongPress}
              delayLongPress={280}
              className={cn(
                'min-h-[68px] flex-row items-center gap-3.5 rounded-2xl border bg-card px-4 py-3.5 active:bg-accent',
                selected ? 'border-primary bg-accent' : 'border-border'
              )}>
              {onCheckPress ? (
                <View accessible accessibilityLabel={isDone ? 'Mark as not done' : 'Mark as done'}>
                  <Checkbox checked={isDone} disabled={selectionMode} onCheckedChange={onCheckPress} />
                </View>
              ) : leadingText ? (
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                  <Text className="font-sans-semibold text-base uppercase text-secondary-foreground">
                    {leadingText}
                  </Text>
                </View>
              ) : null}

              <View className="flex-1 gap-0.5">
                <Text
                  numberOfLines={1}
                  className={cn(
                    prominent ? 'font-sans-semibold' : 'font-sans-medium',
                    isDone && 'text-muted-foreground line-through'
                  )}>
                  {title}
                </Text>
                {subtitle ? (
                  <Text numberOfLines={subtitleLines} className="text-sm leading-5 text-muted-foreground">
                    {subtitle}
                  </Text>
                ) : null}
              </View>

              {selectionMode ? (
                <Icon
                  name={selected ? 'check-circle' : 'circle'}
                  size={22}
                  className={selected ? 'text-primary' : 'text-muted-foreground'}
                />
              ) : trailingAction ? (
                <Button
                  accessibilityLabel={trailingAction.accessibilityLabel}
                  variant="ghost"
                  size="icon"
                  className="-mr-2 h-9 w-9"
                  onPress={trailingAction.onPress}>
                  <Icon name={trailingAction.icon} size={18} className="text-muted-foreground" />
                </Button>
              ) : meta ? (
                <Badge variant="secondary">
                  <Text numberOfLines={1}>{meta}</Text>
                </Badge>
              ) : showChevron ? (
                <View className="items-end gap-1">
                  {timestamp ? <Text className="text-xs text-muted-foreground">{timestamp}</Text> : null}
                  <Icon name="chevron-right" size={18} className="text-muted-foreground" />
                </View>
              ) : timestamp ? (
                <Text className="text-xs text-muted-foreground">{timestamp}</Text>
              ) : null}
            </Pressable>
          </Animated.View>
        </PanGestureHandler>
      </View>
    </View>
  );
}
