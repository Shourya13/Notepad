import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { PanGestureHandler, State } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";

import { AppFooter, FooterKey } from "@/features/navigation/app-footer";
import { AddItemModal } from "@/features/notepad/components/add-item-modal";
import { AppHeader } from "@/features/notepad/components/app-header";
import { EntityList } from "@/features/notepad/components/entity-list";
import { SearchBar } from "@/features/notepad/components/search-bar";
import {
    TodoGroupActionsModal,
    TodoGroupNameModal,
} from "@/features/notepad/components/todo-group-modals";
import { useNotepadStore } from "@/features/notepad/notepad-store-provider";
import { SectionKey, sectionMeta } from "@/features/notepad/types";
import { useNotepadEntities } from "@/features/notepad/use-notepad-entities";
import { RecipeList } from "@/features/recipes/components/recipe-list";
import { useRecipes } from "@/features/recipes/use-recipes";
import { SharedLink, useSharedLink } from "@/features/share/shared-link";
import { useDriveSync } from "@/features/sync/drive-sync-provider";
import { useAppTheme } from "@/hooks/use-app-theme";

// Order used by the bottom nav and by the swipe navigation gesture below.
const SECTION_ORDER: SectionKey[] = [
  "notes",
  "todos",
  "shopping",
  "links",
  "recipes",
];

// The add button says exactly what it will do in the current section.
const COMPOSER_LABELS: Record<SectionKey, string> = {
  notes: "New note",
  todos: "New task",
  shopping: "Add item",
  links: "Save link",
  recipes: "New recipe",
};

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

const SWIPE_NAV_DISTANCE = 60;
const SWIPE_NAV_VELOCITY = 500;

export default function NotepadApp() {
  const router = useRouter();

  const [activeSection, setActiveSection] = useState<SectionKey>("notes");
  const [itemModalOpen, setItemModalOpen] = useState(false);
  // True while the Add Link sheet was opened by another app's Share action.
  const [sharedLinkFlow, setSharedLinkFlow] = useState(false);

  // Todo grouping — selection + modal state.
  const [selectedTodoIds, setSelectedTodoIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [groupNameModal, setGroupNameModal] = useState<
    | { visible: false }
    | { visible: true; mode: "create" }
    | { visible: true; mode: "rename"; groupId: string; initialValue: string }
  >({ visible: false });
  const [groupActionsId, setGroupActionsId] = useState<string | null>(null);

  const todoSelectionMode = selectedTodoIds.size > 0;

  const { store, setStore, isHydrated, storageError } = useNotepadStore();
  const entities = useNotepadEntities(store, setStore);
  const recipesApi = useRecipes(store, setStore);

  const { colors, isDark } = useAppTheme();
  const driveSync = useDriveSync();

  const todoOpenCount = store.todos.filter((item) => !item.done).length;
  const activeSubtitle =
    activeSection === "notes"
      ? store.notes.length === 0
        ? "Nothing written yet"
        : plural(store.notes.length, "note")
      : activeSection === "todos"
        ? store.todos.length === 0
          ? "Nothing to do"
          : todoOpenCount === 0
            ? "All done"
            : `${todoOpenCount} left to do`
        : activeSection === "shopping"
          ? store.shopping.length === 0
            ? "Nothing to buy"
            : `${store.shopping.length} to buy`
          : activeSection === "recipes"
            ? store.recipes.length === 0
              ? "No recipes yet"
              : plural(store.recipes.length, "recipe")
            : store.links.length === 0
              ? "No saved links"
              : plural(store.links.length, "saved link");

  const activeMeta = sectionMeta[activeSection];
  const composerLabel = COMPOSER_LABELS[activeSection];

  // A link shared from another app (Facebook, Instagram, a browser...) opens the
  // Add Link sheet with the URL filled in, ready for a description.
  const handleSharedLink = useCallback(
    (link: SharedLink) => {
      setActiveSection("links");
      entities.cancelLinkEdit();
      entities.setLinkUrlInput(link.url);
      entities.setLinkDescriptionInput(link.note);
      setSharedLinkFlow(true);
      setItemModalOpen(true);
    },
    [entities],
  );
  useSharedLink(isHydrated, handleSharedLink);

  const goToAdjacentSection = useCallback(
    (direction: "next" | "prev") => {
      const currentIndex = SECTION_ORDER.indexOf(activeSection);
      if (currentIndex === -1) return;
      const nextIndex =
        direction === "next" ? currentIndex + 1 : currentIndex - 1;
      if (nextIndex < 0 || nextIndex >= SECTION_ORDER.length) return;
      Haptics.selectionAsync().catch(() => {});
      setActiveSection(SECTION_ORDER[nextIndex]);
    },
    [activeSection],
  );

  // Horizontal swipe on the content area navigates between sections. The
  // activation offset is intentionally larger than the SwipeableCard's inner
  // swipe threshold so card-swipe-to-delete keeps winning when the gesture
  // starts on top of a card. A vertical fail-offset also lets the ScrollView
  // scroll normally.
  const onSectionSwipeStateChange = useCallback(
    (event: { nativeEvent: { state: number; translationX: number; velocityX: number } }) => {
      const { state, translationX, velocityX } = event.nativeEvent;
      if (state !== State.END) return;
      // Skip while the user is mid-selection so tasks aren't lost accidentally.
      if (todoSelectionMode) return;
      const crossedDistance = Math.abs(translationX) > SWIPE_NAV_DISTANCE;
      const crossedVelocity = Math.abs(velocityX) > SWIPE_NAV_VELOCITY;
      if (!crossedDistance && !crossedVelocity) return;
      if (translationX < 0) {
        goToAdjacentSection("next");
      } else if (translationX > 0) {
        goToAdjacentSection("prev");
      }
    },
    [goToAdjacentSection, todoSelectionMode],
  );

  // Exit todo selection mode whenever the user navigates away from todos.
  useEffect(() => {
    if (activeSection !== "todos" && selectedTodoIds.size > 0) {
      setSelectedTodoIds(new Set());
    }
  }, [activeSection, selectedTodoIds.size]);

  const enterTodoSelection = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setSelectedTodoIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const toggleTodoSelection = useCallback((id: string) => {
    setSelectedTodoIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const exitTodoSelection = useCallback(() => {
    setSelectedTodoIds(new Set());
  }, []);

  const openCreateGroupModal = () => {
    if (selectedTodoIds.size === 0) return;
    setGroupNameModal({ visible: true, mode: "create" });
  };

  const submitGroupNameModal = (title: string) => {
    if (!groupNameModal.visible) return;
    if (groupNameModal.mode === "create") {
      const ids = Array.from(selectedTodoIds);
      entities.createTodoGroup(title, ids);
      exitTodoSelection();
    } else {
      entities.renameTodoGroup(groupNameModal.groupId, title);
    }
    setGroupNameModal({ visible: false });
  };

  const activeGroup = groupActionsId
    ? (entities.todoGroups.find((g) => g.id === groupActionsId) ?? null)
    : null;

  const openComposer = () => {
    if (activeSection === "recipes") {
      const recipe = recipesApi.createRecipe();
      router.push({ pathname: "/recipe/[id]", params: { id: recipe.id } });
      return;
    }
    setSharedLinkFlow(false);
    setItemModalOpen(true);
  };

  const closeComposer = () => {
    if (activeSection === "notes") {
      entities.cancelNoteEdit();
    } else if (activeSection === "todos") {
      entities.cancelTodoEdit();
    } else if (activeSection === "shopping") {
      entities.cancelShoppingEdit();
    } else {
      entities.cancelLinkEdit();
    }
    setSharedLinkFlow(false);
    setItemModalOpen(false);
  };

  const submitFromModal = () => {
    if (activeSection === "notes") {
      const isEditing = !!entities.editingNoteId;
      const saved = entities.handleNoteSubmit();
      // Close only when saving an existing note, not when adding new ones
      if (saved && isEditing) {
        setItemModalOpen(false);
      }
      return;
    }
    if (activeSection === "todos") {
      const isEditing = !!entities.editingTodoId;
      const saved = entities.handleTodoSubmit();
      if (saved && isEditing) {
        setItemModalOpen(false);
      }
      return;
    }

    if (activeSection === "shopping") {
      const isEditing = !!entities.editingShoppingId;
      const saved = entities.handleShoppingSubmit();
      if (saved && isEditing) {
        setItemModalOpen(false);
      }
      return;
    }

    const isEditing = !!entities.linkEditingId;
    const saved = entities.handleLinkSubmit();
    // A shared link is a one-off: close the sheet once it has been saved.
    if (saved && (isEditing || sharedLinkFlow)) {
      setSharedLinkFlow(false);
      setItemModalOpen(false);
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={["top"]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      <View className="flex-1">
        <AppHeader
          title={activeMeta.title}
          subtitle={activeSubtitle}
          syncStatus={driveSync.status}
          onOpenSync={() => router.push("/sync")}
          onOpenThemes={() => router.push("/themes")}
        />

        {storageError ? (
          <View className="mx-5 mb-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3">
            <Text className="text-sm text-destructive">{storageError}</Text>
          </View>
        ) : null}

        {activeSection === "todos" && todoSelectionMode ? (
          <View className="mx-5 mb-3 flex-row items-center gap-2 rounded-2xl border border-border bg-secondary py-2 pl-4 pr-2">
            <Text className="flex-1 font-sans-semibold">
              {selectedTodoIds.size} selected
            </Text>
            <Button
              accessibilityLabel="Group selected tasks"
              size="sm"
              onPress={openCreateGroupModal}
            >
              <Icon name="folder-plus" size={16} className="text-primary-foreground" />
              <Text>Group tasks</Text>
            </Button>
            <Button
              accessibilityLabel="Cancel selection"
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              onPress={exitTodoSelection}
            >
              <Icon name="x" size={20} />
            </Button>
          </View>
        ) : activeSection === "notes" ? (
          <SearchBar
            placeholder="Search notes"
            value={entities.noteSearch}
            onChangeText={entities.setNoteSearch}
          />
        ) : activeSection === "todos" ? (
          <SearchBar
            placeholder="Search tasks"
            value={entities.todoSearch}
            onChangeText={entities.setTodoSearch}
          />
        ) : activeSection === "shopping" ? (
          <SearchBar
            placeholder="Search shopping"
            value={entities.shoppingSearch}
            onChangeText={entities.setShoppingSearch}
          />
        ) : activeSection === "links" ? (
          <SearchBar
            autoCapitalize="none"
            placeholder="Search links"
            value={entities.linkSearch}
            onChangeText={entities.setLinkSearch}
          />
        ) : null}

        <View className="flex-1">
          <PanGestureHandler
            activeOffsetX={[-30, 30]}
            failOffsetY={[-15, 15]}
            onHandlerStateChange={onSectionSwipeStateChange}
          >
            <View className="flex-1">
              {activeSection === "recipes" ? (
                <RecipeList
                  recipes={recipesApi.recipes}
                  isHydrated={isHydrated}
                  onOpen={(recipe) =>
                    router.push({ pathname: "/recipe/[id]", params: { id: recipe.id } })
                  }
                  onDelete={recipesApi.deleteRecipe}
                />
              ) : (
                <EntityList
                  activeSection={activeSection}
                  isHydrated={isHydrated}
                  notes={entities.notes}
                  todos={entities.todos}
                  todoGroups={entities.todoGroups}
                  todosByGroup={entities.todosByGroup}
                  ungroupedTodos={entities.ungroupedTodos}
                  links={entities.links}
                  shoppingItems={entities.shoppingItems}
                  deferredNoteSearch={entities.deferredNoteSearch}
                  deferredTodoSearch={entities.deferredTodoSearch}
                  deferredLinkSearch={entities.deferredLinkSearch}
                  deferredShoppingSearch={entities.deferredShoppingSearch}
                  todoSelectionMode={todoSelectionMode}
                  selectedTodoIds={selectedTodoIds}
                  onEditNote={(item) => {
                    entities.editNote(item);
                    setItemModalOpen(true);
                  }}
                  onDeleteNote={entities.deleteNote}
                  onEditTodo={(item) => {
                    entities.editTodo(item);
                    setItemModalOpen(true);
                  }}
                  onDeleteTodo={entities.deleteTodo}
                  onToggleTodo={entities.toggleTodo}
                  onEnterTodoSelection={enterTodoSelection}
                  onToggleTodoSelection={toggleTodoSelection}
                  onEditShopping={(item) => {
                    entities.editShopping(item);
                    setItemModalOpen(true);
                  }}
                  onDeleteShopping={entities.deleteShopping}
                  onEditLink={(item) => {
                    entities.editLink(item);
                    setSharedLinkFlow(false);
                    setItemModalOpen(true);
                  }}
                  onDeleteLink={entities.deleteLink}
                  onOpenGroupActions={setGroupActionsId}
                />
              )}
            </View>
          </PanGestureHandler>

          <Pressable
            accessibilityLabel={composerLabel}
            accessibilityRole="button"
            onPress={openComposer}
            className="absolute bottom-4 right-5 h-14 flex-row items-center gap-2 rounded-full bg-primary px-5 shadow-lg shadow-black/30 active:opacity-90"
          >
            <Icon name="plus" size={22} className="text-primary-foreground" />
            <Text className="font-sans-semibold text-primary-foreground">{composerLabel}</Text>
          </Pressable>
        </View>

        <AppFooter
          activeKey={activeSection}
          onPress={(key: FooterKey) => setActiveSection(key)}
        />

        <AddItemModal
          visible={itemModalOpen}
          activeSection={activeSection}
          noteTitle={entities.noteTitle}
          noteBody={entities.noteBody}
          editingNoteId={entities.editingNoteId}
          todoTitle={entities.todoTitle}
          editingTodoId={entities.editingTodoId}
          shoppingLabel={entities.shoppingLabel}
          shoppingQuantity={entities.shoppingQuantity}
          editingShoppingId={entities.editingShoppingId}
          linkUrlInput={entities.linkUrlInput}
          linkDescriptionInput={entities.linkDescriptionInput}
          linkEditingId={entities.linkEditingId}
          sharedLink={sharedLinkFlow}
          setNoteTitle={entities.setNoteTitle}
          setNoteBody={entities.setNoteBody}
          setTodoTitle={entities.setTodoTitle}
          setShoppingLabel={entities.setShoppingLabel}
          setShoppingQuantity={entities.setShoppingQuantity}
          setLinkUrlInput={entities.setLinkUrlInput}
          setLinkDescriptionInput={entities.setLinkDescriptionInput}
          onClose={closeComposer}
          onSubmitNote={submitFromModal}
          onSubmitTodo={submitFromModal}
          onSubmitShopping={submitFromModal}
          onSubmitLink={submitFromModal}
        />

        <TodoGroupNameModal
          visible={groupNameModal.visible}
          mode={groupNameModal.visible ? groupNameModal.mode : "create"}
          initialValue={
            groupNameModal.visible && groupNameModal.mode === "rename"
              ? groupNameModal.initialValue
              : ""
          }
          selectionCount={
            groupNameModal.visible && groupNameModal.mode === "create"
              ? selectedTodoIds.size
              : undefined
          }
          onSubmit={submitGroupNameModal}
          onClose={() => setGroupNameModal({ visible: false })}
        />

        <TodoGroupActionsModal
          visible={activeGroup !== null}
          groupTitle={activeGroup?.title ?? ""}
          onRename={() => {
            if (!activeGroup) return;
            setGroupNameModal({
              visible: true,
              mode: "rename",
              groupId: activeGroup.id,
              initialValue: activeGroup.title,
            });
            setGroupActionsId(null);
          }}
          onUngroup={() => {
            if (!activeGroup) return;
            entities.deleteTodoGroup(activeGroup.id, { deleteTodos: false });
            setGroupActionsId(null);
          }}
          onDeleteWithTodos={() => {
            if (!activeGroup) return;
            entities.deleteTodoGroup(activeGroup.id, { deleteTodos: true });
            setGroupActionsId(null);
          }}
          onClose={() => setGroupActionsId(null)}
        />
      </View>
    </SafeAreaView>
  );
}
