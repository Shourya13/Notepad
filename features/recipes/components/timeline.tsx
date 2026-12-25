import { Pressable, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

import { ACTION_CONFIG } from '../action-config';
import { Step } from '../types';

import { StepDragHandle } from './step-drag-handle';

type Props = {
  steps: Step[];
  dropIndex: number | null;
  draggingStepId: string | null;
  onEditIngredient: (stepId: string) => void;
  onEditAction: (stepId: string) => void;
  onDeleteStep: (stepId: string) => void;
  onAddIngredient: () => void;
  onAddAction: () => void;
  /**
   * Receives a ref to the inner View whose top is the y=0 origin used by
   * `onStepLayout` measurements. The parent uses this to convert absolute
   * pointer coordinates into list-local coordinates via measureInWindow.
   */
  registerListRef: (node: View | null) => void;
  onListLayout: () => void;
  onStepLayout: (stepId: string, y: number, height: number) => void;
  onStepDragStart: (stepId: string, x: number, y: number) => void;
  onStepDragMove: (x: number, y: number) => void;
  onStepDragEnd: () => void;
};

const formatIngredient = (
  step: Extract<Step, { kind: 'ingredient' }>,
): string => {
  const { ingredient } = step;
  const parts: string[] = [];
  if (ingredient.quantity != null) {
    parts.push(String(ingredient.quantity));
  }
  if (ingredient.unit) {
    parts.push(ingredient.unit);
  }
  parts.push(ingredient.name);
  let line = parts.join(' ');
  if (ingredient.prep) {
    line += `, ${ingredient.prep}`;
  }
  return line;
};

function DropIndicator() {
  return <View className="my-1 ml-9 mr-1 h-[3px] rounded-full bg-primary" />;
}

export function Timeline({
  steps,
  dropIndex,
  draggingStepId,
  onEditIngredient,
  onEditAction,
  onDeleteStep,
  onAddIngredient,
  onAddAction,
  registerListRef,
  onListLayout,
  onStepLayout,
  onStepDragStart,
  onStepDragMove,
  onStepDragEnd,
}: Props) {
  const isEmpty = steps.length === 0;

  return (
    <View className="gap-3">
      {isEmpty ? (
        <View ref={registerListRef} onLayout={onListLayout}>
          <Pressable
            onPress={onAddAction}
            className="items-center gap-2 rounded-2xl border border-dashed border-input bg-card px-6 py-8 active:bg-accent">
            <Icon name="list" size={26} className="text-muted-foreground" />
            <Text className="font-sans-semibold">Empty timeline</Text>
            <Text className="text-center text-sm text-muted-foreground">
              Tap to add your first action, or add an ingredient below.
            </Text>
            {dropIndex === 0 ? <DropIndicator /> : null}
          </Pressable>
        </View>
      ) : (
        <View ref={registerListRef} onLayout={onListLayout}>
          {dropIndex === 0 ? <DropIndicator /> : null}

          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            const isBeingDragged = step.id === draggingStepId;
            return (
              <View key={step.id}>
                <View
                  onLayout={(e) =>
                    onStepLayout(step.id, e.nativeEvent.layout.y, e.nativeEvent.layout.height)
                  }
                  className={cn('flex-row items-stretch gap-2.5 pb-2', isBeingDragged && 'opacity-30')}>
                  <View className="w-6 items-center pt-[22px]">
                    <View
                      className={cn(
                        'h-3 w-3 rounded-full',
                        step.kind === 'ingredient' ? 'border-2 border-muted-foreground' : 'bg-primary'
                      )}
                    />
                    {!isLast ? <View className="mt-1 min-h-3.5 w-0.5 flex-1 bg-border" /> : null}
                  </View>

                  {step.kind === 'ingredient' ? (
                    <Pressable
                      onPress={() => onEditIngredient(step.id)}
                      className="min-h-14 flex-1 flex-row items-center rounded-2xl border border-border bg-card py-2 pl-4 pr-1 active:bg-accent">
                      <Text numberOfLines={2} className="flex-1 font-sans-medium">
                        {formatIngredient(step)}
                      </Text>
                      <Button
                        accessibilityLabel="Remove ingredient"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        onPress={() => onDeleteStep(step.id)}>
                        <Icon name="x" size={18} className="text-muted-foreground" />
                      </Button>
                      <StepDragHandle
                        stepId={step.id}
                        onDragStart={onStepDragStart}
                        onDragMove={onStepDragMove}
                        onDragEnd={onStepDragEnd}
                      />
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => onEditAction(step.id)}
                      className="min-h-14 flex-1 flex-row items-center rounded-2xl border border-border bg-card py-2 pl-4 pr-1 active:bg-accent">
                      <View className="flex-1 gap-1">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <Icon name={ACTION_CONFIG[step.action].icon} size={17} className="text-primary" />
                          <Text className="font-sans-semibold">{ACTION_CONFIG[step.action].label}</Text>
                          {step.durationMin != null ? (
                            <View className="rounded-md bg-secondary px-2 py-0.5">
                              <Text className="font-sans-medium text-xs text-secondary-foreground">
                                {step.durationMin} min
                              </Text>
                            </View>
                          ) : null}
                          {step.tempC != null ? (
                            <View className="rounded-md bg-secondary px-2 py-0.5">
                              <Text className="font-sans-medium text-xs text-secondary-foreground">
                                {step.tempC}°C
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        {step.note ? (
                          <Text className="text-sm text-muted-foreground">{step.note}</Text>
                        ) : null}
                      </View>
                      <Button
                        accessibilityLabel="Remove step"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9"
                        onPress={() => onDeleteStep(step.id)}>
                        <Icon name="x" size={18} className="text-muted-foreground" />
                      </Button>
                      <StepDragHandle
                        stepId={step.id}
                        onDragStart={onStepDragStart}
                        onDragMove={onStepDragMove}
                        onDragEnd={onStepDragEnd}
                      />
                    </Pressable>
                  )}
                </View>

                {dropIndex === index + 1 ? <DropIndicator /> : null}
              </View>
            );
          })}
        </View>
      )}

      <View className="mt-3 flex-row gap-3">
        <Button variant="secondary" className="flex-1" onPress={onAddIngredient}>
          <Icon name="tag" size={18} className="text-secondary-foreground" />
          <Text>Ingredient</Text>
        </Button>
        <Button className="flex-1" onPress={onAddAction}>
          <Icon name="plus" size={18} className="text-primary-foreground" />
          <Text>Add action</Text>
        </Button>
      </View>
    </View>
  );
}
