import { ScrollView, View } from 'react-native';

import { EmptyState } from '@/features/notepad/components/empty-state';
import { SwipeableCard } from '@/features/notepad/components/swipeable-card';
import { formatShortDate } from '@/features/notepad/utils';
import { Recipe } from '../types';

type Props = {
  recipes: Recipe[];
  isHydrated: boolean;
  onOpen: (recipe: Recipe) => void;
  onDelete: (id: string) => void;
};

const buildSubtitle = (recipe: Recipe) => {
  const ingredientCount = recipe.steps.filter((s) => s.kind === 'ingredient').length;
  const actionCount = recipe.steps.filter((s) => s.kind === 'action').length;
  const totalMin = recipe.steps.reduce(
    (sum, s) => (s.kind === 'action' ? sum + (s.durationMin ?? 0) : sum),
    0,
  );
  const parts: string[] = [];
  if (ingredientCount) parts.push(`${ingredientCount} ingredient${ingredientCount === 1 ? '' : 's'}`);
  if (actionCount) parts.push(`${actionCount} step${actionCount === 1 ? '' : 's'}`);
  if (totalMin) parts.push(`${totalMin} min`);
  return parts.length ? parts.join(', ') : 'No ingredients or steps yet';
};

export function RecipeList({ recipes, isHydrated, onOpen, onDelete }: Props) {
  return (
    <View className="flex-1">
      <ScrollView
        contentContainerClassName="pb-44 pt-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!isHydrated && <EmptyState icon="loader" title="Loading..." />}

        {isHydrated && recipes.length === 0 && (
          <EmptyState
            icon="book-open"
            title="No recipes yet"
            hint="Tap the + button to write down a dish."
          />
        )}

        {isHydrated &&
          recipes.map((recipe) => (
            <SwipeableCard
              key={recipe.id}
              id={recipe.id}
              prominent
              showChevron
              title={recipe.title || 'Untitled recipe'}
              subtitle={buildSubtitle(recipe)}
              timestamp={formatShortDate(recipe.updatedAt)}
              onPress={() => onOpen(recipe)}
              onLeftSwipe={() => onDelete(recipe.id)}
              showDoneAction={false}
            />
          ))}
      </ScrollView>
    </View>
  );
}
