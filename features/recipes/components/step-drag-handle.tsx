import { useRef } from 'react';
import { View } from 'react-native';
import { PanGestureHandler, State } from 'react-native-gesture-handler';

import { Icon } from '@/components/ui/icon';

type Props = {
  stepId: string;
  onDragStart: (stepId: string, x: number, y: number) => void;
  onDragMove: (x: number, y: number) => void;
  onDragEnd: () => void;
};

export function StepDragHandle({ stepId, onDragStart, onDragMove, onDragEnd }: Props) {
  const dragging = useRef(false);

  const onGestureEvent = (event: any) => {
    const { absoluteX, absoluteY } = event.nativeEvent;
    if (!dragging.current) {
      dragging.current = true;
      onDragStart(stepId, absoluteX, absoluteY);
    } else {
      onDragMove(absoluteX, absoluteY);
    }
  };

  const onHandlerStateChange = (event: any) => {
    const { state } = event.nativeEvent;
    if (state === State.END || state === State.CANCELLED || state === State.FAILED) {
      if (dragging.current) {
        onDragEnd();
      }
      dragging.current = false;
    }
  };

  return (
    <PanGestureHandler
      activeOffsetX={[-2, 2]}
      activeOffsetY={[-2, 2]}
      onGestureEvent={onGestureEvent}
      onHandlerStateChange={onHandlerStateChange}
    >
      <View className="h-11 w-9 items-center justify-center" hitSlop={6}>
        <Icon name="menu" size={18} className="text-muted-foreground" />
      </View>
    </PanGestureHandler>
  );
}
