import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';

import { useNotepadStore } from '@/features/notepad/notepad-store-provider';
import { createId } from '@/features/notepad/utils';
import { ACTION_CONFIG } from '@/features/recipes/action-config';
import { ActionEditSheet } from '@/features/recipes/components/action-edit-sheet';
import { ActionPicker } from '@/features/recipes/components/action-picker';
import { IngredientForm } from '@/features/recipes/components/ingredient-form';
import { Timeline } from '@/features/recipes/components/timeline';
import { ActionKind, ActionStep, Ingredient, Step } from '@/features/recipes/types';
import { useRecipes } from '@/features/recipes/use-recipes';
import { useAppTheme } from '@/hooks/use-app-theme';

import { recipeEditorStyles as styles } from '@/features/recipes/recipe-editor.styles';

export default function RecipeEditorScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { store, setStore } = useNotepadStore();
  const { getRecipe, updateRecipe, setSteps } = useRecipes(store, setStore);

  const recipe = useMemo(() => (id ? getRecipe(id) : null), [getRecipe, id]);

  const { colors, isDark } = useAppTheme();

  const [title, setTitle] = useState(recipe?.title ?? '');
  const [servings, setServings] = useState<string>(
    recipe?.servings ? String(recipe.servings) : '2',
  );

  const [ingredientFormOpen, setIngredientFormOpen] = useState(false);
  const [editingIngredientStepId, setEditingIngredientStepId] = useState<string | null>(null);
  const [editingActionStepId, setEditingActionStepId] = useState<string | null>(null);

  // Action picker sheet state
  const [actionPickerOpen, setActionPickerOpen] = useState(false);
  const [actionInsertIndex, setActionInsertIndex] = useState<number | null>(null);

  // Drag state for action chips dropping into the timeline (or step reorder)
  type Drag =
    | { kind: 'new'; action: ActionKind }
    | { kind: 'reorder'; stepId: string };
  const [drag, setDrag] = useState<Drag | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const ghostX = useRef(new Animated.Value(0)).current;
  const ghostY = useRef(new Animated.Value(0)).current;
  const stepLayoutsRef = useRef<Map<string, { y: number; height: number }>>(new Map());
  const stepOrderRef = useRef<string[]>([]);
  const stepListRef = useRef<View | null>(null);
  // Window-Y of the step list's top edge. Refreshed on drag start, drag move
  // and on scroll so dragging while scrolling stays accurate.
  const listWindowYRef = useRef(0);
  const lastDropIndexRef = useRef<number | null>(null);

  useEffect(() => {
    stepOrderRef.current = recipe?.steps.map((s) => s.id) ?? [];
  }, [recipe?.steps]);

  useEffect(() => {
    if (recipe) {
      setTitle(recipe.title);
      setServings(recipe.servings ? String(recipe.servings) : '');
    }
  }, [recipe?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const persist = () => {
    if (!recipe) return;
    const parsedServings = parseInt(servings, 10);
    updateRecipe(recipe.id, {
      title: title.trim(),
      servings: Number.isFinite(parsedServings) && parsedServings > 0 ? parsedServings : undefined,
    });
  };

  const goBack = () => {
    persist();
    router.back();
  };

  const editingIngredient: Ingredient | null = useMemo(() => {
    if (!recipe || !editingIngredientStepId) return null;
    const step = recipe.steps.find((s) => s.id === editingIngredientStepId);
    return step && step.kind === 'ingredient' ? step.ingredient : null;
  }, [recipe, editingIngredientStepId]);

  const openAddIngredient = () => {
    setEditingIngredientStepId(null);
    setIngredientFormOpen(true);
  };

  const openEditIngredient = (stepId: string) => {
    setEditingIngredientStepId(stepId);
    setIngredientFormOpen(true);
  };

  const closeIngredientForm = () => {
    setIngredientFormOpen(false);
    setEditingIngredientStepId(null);
  };

  const submitIngredient = (ingredient: Ingredient) => {
    if (!recipe) return;
    let nextSteps: Step[];
    if (editingIngredientStepId) {
      nextSteps = recipe.steps.map((s) =>
        s.id === editingIngredientStepId && s.kind === 'ingredient'
          ? { ...s, ingredient }
          : s,
      );
    } else {
      nextSteps = [
        ...recipe.steps,
        { id: createId(), kind: 'ingredient', ingredient },
      ];
    }
    setSteps(recipe.id, nextSteps);
  };

  const deleteStep = (stepId: string) => {
    if (!recipe) return;
    setSteps(
      recipe.id,
      recipe.steps.filter((s) => s.id !== stepId),
    );
  };

  const appendAction = (action: ActionKind) => {
    if (!recipe) return;
    const meta = ACTION_CONFIG[action];
    const newStep: Step = {
      id: createId(),
      kind: 'action',
      action,
      durationMin: meta.defaultMin > 0 ? meta.defaultMin : undefined,
    };
    setSteps(recipe.id, [...recipe.steps, newStep]);
  };

  const insertActionAt = (action: ActionKind, index: number) => {
    if (!recipe) return;
    const meta = ACTION_CONFIG[action];
    const newStep: Step = {
      id: createId(),
      kind: 'action',
      action,
      durationMin: meta.defaultMin > 0 ? meta.defaultMin : undefined,
    };
    const next = [...recipe.steps];
    const safeIndex = Math.max(0, Math.min(index, next.length));
    next.splice(safeIndex, 0, newStep);
    setSteps(recipe.id, next);
  };

  const moveStepTo = (stepId: string, targetIndex: number) => {
    if (!recipe) return;
    const fromIndex = recipe.steps.findIndex((s) => s.id === stepId);
    if (fromIndex < 0) return;
    const next = [...recipe.steps];
    const [item] = next.splice(fromIndex, 1);
    // After removal, indices > fromIndex shift down by one
    const adjusted = targetIndex > fromIndex ? targetIndex - 1 : targetIndex;
    const safeIndex = Math.max(0, Math.min(adjusted, next.length));
    next.splice(safeIndex, 0, item);
    setSteps(recipe.id, next);
  };

  const measureList = () => {
    const node = stepListRef.current;
    if (!node) return;
    node.measureInWindow((_x, y) => {
      if (Number.isFinite(y)) {
        listWindowYRef.current = y;
      }
    });
  };

  const computeDropIndex = (absoluteY: number): number => {
    // Convert absolute screen Y -> y within step list (origin = list top)
    const localY = absoluteY - listWindowYRef.current;
    const order = stepOrderRef.current;
    if (order.length === 0) {
      return 0;
    }
    for (let i = 0; i < order.length; i += 1) {
      const layout = stepLayoutsRef.current.get(order[i]);
      if (!layout) continue;
      const midpoint = layout.y + layout.height / 2;
      if (localY < midpoint) {
        return i;
      }
    }
    return order.length;
  };

  const onDragStart = (kind: ActionKind, x: number, y: number) => {
    measureList();
    setDrag({ kind: 'new', action: kind });
    ghostX.setValue(x);
    ghostY.setValue(y);
    const idx = computeDropIndex(y);
    setDropIndex(idx);
    lastDropIndexRef.current = idx;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const onStepDragStart = (stepId: string, x: number, y: number) => {
    measureList();
    setDrag({ kind: 'reorder', stepId });
    ghostX.setValue(x);
    ghostY.setValue(y);
    const idx = computeDropIndex(y);
    setDropIndex(idx);
    lastDropIndexRef.current = idx;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  };

  const onDragMove = (x: number, y: number) => {
    ghostX.setValue(x);
    ghostY.setValue(y);
    const idx = computeDropIndex(y);
    if (idx !== lastDropIndexRef.current) {
      lastDropIndexRef.current = idx;
      setDropIndex(idx);
      Haptics.selectionAsync().catch(() => {});
    }
  };

  const onDragEnd = () => {
    const current = drag;
    const finalIndex = lastDropIndexRef.current;
    setDrag(null);
    setDropIndex(null);
    lastDropIndexRef.current = null;
    if (current && finalIndex != null) {
      if (current.kind === 'new') {
        insertActionAt(current.action, finalIndex);
      } else {
        moveStepTo(current.stepId, finalIndex);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  };

  const handleScroll = () => {
    // Refresh the cached window-Y while the user scrolls during a drag.
    measureList();
  };

  const editingActionStep: ActionStep | null = useMemo(() => {
    if (!recipe || !editingActionStepId) return null;
    const step = recipe.steps.find((s) => s.id === editingActionStepId);
    return step && step.kind === 'action' ? step : null;
  }, [recipe, editingActionStepId]);

  const saveActionEdits = (patch: Partial<ActionStep>) => {
    if (!recipe || !editingActionStepId) return;
    setSteps(
      recipe.id,
      recipe.steps.map((s) =>
        s.id === editingActionStepId && s.kind === 'action' ? { ...s, ...patch } : s,
      ),
    );
  };

  if (!recipe) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.background }}
        edges={['top', 'bottom']}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View className="flex-1 items-center justify-center gap-4 p-6">
          <Text className="text-base text-muted-foreground">Recipe not found.</Text>
          <Button variant="secondary" onPress={() => router.back()}>
            <Text>Go back</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={['top', 'bottom']}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View className="px-5 pb-1 pt-2">
          <Button accessibilityLabel="Back" variant="outline" size="icon" className="self-start" onPress={goBack}>
            <Icon name="arrow-left" size={20} />
          </Button>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          onScroll={handleScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          <TextInput
            className="p-0 font-sans-bold text-3xl tracking-tight text-foreground"
            onBlur={persist}
            onChangeText={setTitle}
            placeholder="Recipe title"
            placeholderTextColor={colors.mutedForeground}
            selectionColor={colors.primary}
            multiline
            value={title}
          />

          <View className="flex-row items-center gap-3">
            <Label>Serves</Label>
            <Input
              className="h-11 w-20 text-center"
              keyboardType="number-pad"
              onBlur={persist}
              onChangeText={setServings}
              placeholder="2"
              value={servings}
            />
          </View>

          <Timeline
            steps={recipe.steps}
            dropIndex={dropIndex}
            draggingStepId={drag?.kind === 'reorder' ? drag.stepId : null}
            onEditIngredient={openEditIngredient}
            onEditAction={(stepId) => setEditingActionStepId(stepId)}
            onDeleteStep={deleteStep}
            onAddIngredient={openAddIngredient}
            onAddAction={() => {
              setActionInsertIndex(null);
              setActionPickerOpen(true);
            }}
            registerListRef={(node) => {
              stepListRef.current = node;
            }}
            onListLayout={measureList}
            onStepLayout={(stepId, y, height) => {
              stepLayoutsRef.current.set(stepId, { y, height });
            }}
            onStepDragStart={onStepDragStart}
            onStepDragMove={onDragMove}
            onStepDragEnd={onDragEnd}
          />
        </ScrollView>

        <ActionPicker
          visible={actionPickerOpen}
          insertIndex={actionInsertIndex}
          totalSteps={recipe.steps.length}
          onClose={() => setActionPickerOpen(false)}
          onSwitchToIngredient={() => {
            setActionPickerOpen(false);
            openAddIngredient();
          }}
          onSelect={(action) => {
            if (actionInsertIndex == null) {
              appendAction(action);
            } else {
              insertActionAt(action, actionInsertIndex);
            }
            setActionInsertIndex(null);
          }}
        />

        {drag ? (
          <Animated.View
            style={[
              styles.ghost,
              {
                backgroundColor: colors.primary,
                pointerEvents: 'none',
                transform: [
                  { translateX: Animated.subtract(ghostX, new Animated.Value(40)) },
                  { translateY: Animated.subtract(ghostY, new Animated.Value(40)) },
                ],
              },
            ]}
          >
            {drag.kind === 'new' ? (
              <>
                <Icon name={ACTION_CONFIG[drag.action].icon} size={18} className="text-primary-foreground" />
                <Text className="font-sans-semibold text-sm text-primary-foreground">
                  {ACTION_CONFIG[drag.action].label}
                </Text>
              </>
            ) : (
              (() => {
                const step = recipe.steps.find((s) => s.id === drag.stepId);
                if (!step) return null;
                if (step.kind === 'ingredient') {
                  return (
                    <>
                      <Icon name="tag" size={18} className="text-primary-foreground" />
                      <Text className="font-sans-semibold text-sm text-primary-foreground" numberOfLines={1}>
                        {step.ingredient.name}
                      </Text>
                    </>
                  );
                }
                return (
                  <>
                    <Icon name={ACTION_CONFIG[step.action].icon} size={18} className="text-primary-foreground" />
                    <Text className="font-sans-semibold text-sm text-primary-foreground">
                      {ACTION_CONFIG[step.action].label}
                    </Text>
                  </>
                );
              })()
            )}
          </Animated.View>
        ) : null}

        <IngredientForm
          visible={ingredientFormOpen}
          initial={editingIngredient}
          onClose={closeIngredientForm}
          onSubmit={submitIngredient}
          onSwitchToAction={() => {
            closeIngredientForm();
            setActionInsertIndex(null);
            setActionPickerOpen(true);
          }}
        />

        <ActionEditSheet
          visible={!!editingActionStepId}
          step={editingActionStep}
          onClose={() => setEditingActionStepId(null)}
          onSave={saveActionEdits}
          onDelete={() => editingActionStepId && deleteStep(editingActionStepId)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
