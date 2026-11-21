import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    Animated,
    Easing,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { PanGestureHandler, State } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { Fonts } from "@/constants/theme";
import { AppFooter, FooterKey } from "@/features/navigation/app-footer";
import { AddItemModal } from "@/features/notepad/components/add-item-modal";
import { EntityList } from "@/features/notepad/components/entity-list";
import {
    TodoGroupActionsModal,
    TodoGroupNameModal,
} from "@/features/notepad/components/todo-group-modals";
import { indexStyles as styles } from "@/features/notepad/notepad-screen.styles";
import { SectionKey, sectionMeta } from "@/features/notepad/types";
import { useNotepadEntities } from "@/features/notepad/use-notepad-entities";
import { useNotepadStore } from "@/features/notepad/notepad-store-provider";
import { useDriveSync } from "@/features/sync/drive-sync-provider";
import { RecipeList } from "@/features/recipes/components/recipe-list";
import { useRecipes } from "@/features/recipes/use-recipes";
import { useAppTheme } from "@/hooks/use-app-theme";

export default function NotepadApp() {
  const router = useRouter();

  const [activeSection, setActiveSection] = useState<SectionKey>("notes");
  const [menuOpen, setMenuOpen] = useState(false);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const menuProgress = useRef(new Animated.Value(0)).current;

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

  const { preferences, activeTheme, palette, isDark } = useAppTheme();
  const driveSync = useDriveSync();

  useEffect(() => {
    Animated.timing(menuProgress, {
      toValue: menuOpen ? 1 : 0,
      duration: menuOpen ? 240 : 180,
      easing: menuOpen ? Easing.out(Easing.cubic) : Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [menuOpen, menuProgress]);

  const menuTranslateX = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-280, 0],
  });

  const menuOverlayOpacity = menuProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const todoDoneCount = store.todos.filter((item) => item.done).length;
  const todoOpenCount = store.todos.length - todoDoneCount;
  const activeCountLabel =
    activeSection === "notes"
      ? `${store.notes.length} notes`
      : activeSection === "todos"
        ? `${todoOpenCount} open | ${todoDoneCount} done`
        : activeSection === "shopping"
          ? `${store.shopping.length} items`
          : activeSection === "recipes"
            ? `${store.recipes.length} recipes`
            : `${store.links.length} links`;

  const activeMeta = sectionMeta[activeSection];

  const switchSection = (section: SectionKey) => {
    setActiveSection(section);
    setMenuOpen(false);
  };

  const onFooterPress = (key: FooterKey) => {
    setActiveSection(key);
  };

  // Order used by the bottom nav and by the swipe navigation gesture below.
  const SECTION_ORDER: SectionKey[] = [
    "notes",
    "todos",
    "shopping",
    "links",
    "recipes",
  ];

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
  const SWIPE_NAV_DISTANCE = 60;
  const SWIPE_NAV_VELOCITY = 500;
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

  const activeGroup =
    groupActionsId
      ? entities.todoGroups.find((g) => g.id === groupActionsId) ?? null
      : null;

  const openComposer = () => {
    if (activeSection === "recipes") {
      const recipe = recipesApi.createRecipe();
      router.push({ pathname: "/recipe/[id]", params: { id: recipe.id } });
      return;
    }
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
    if (saved && isEditing) {
      setItemModalOpen(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: palette.background }]}
      edges={["top", "bottom"]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={styles.flex}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityLabel="Open functionality menu"
            onPress={() => setMenuOpen(true)}
            style={[
              styles.iconButton,
              { backgroundColor: palette.panel },
            ]}
          >
            <MaterialIcons color={palette.text} name="menu" size={22} />
          </Pressable>

          <View style={styles.headerTitleWrap}>
            <Text
              style={[
                styles.headerTitle,
                { color: palette.text, fontFamily: Fonts.rounded },
              ]}
            >
              {activeMeta.title}
            </Text>
            <Text style={[styles.headerSubtitle, { color: palette.muted }]}>
              {activeCountLabel}
            </Text>
          </View>
        </View>

        {storageError ? (
          <View
            style={[
              styles.warningBox,
              {
                backgroundColor: palette.dangerSoft,
                borderColor: palette.danger,
              },
            ]}
          >
            <Text style={[styles.warningText, { color: palette.danger }]}>
              {storageError}
            </Text>
          </View>
        ) : null}

        {activeSection !== "recipes" ? (
          activeSection === "todos" && todoSelectionMode ? (
            <View
              style={[
                styles.searchWrap,
                {
                  backgroundColor: palette.accentSoft,
                  borderColor: palette.accent,
                  borderWidth: 1,
                },
              ]}
            >
              <MaterialIcons
                color={palette.accent}
                name="check-circle"
                size={18}
              />
              <Text
                style={[
                  styles.searchInput,
                  { color: palette.text, fontWeight: "600" },
                ]}
              >
                {selectedTodoIds.size} selected
              </Text>
              <Pressable
                accessibilityLabel="Group selected tasks"
                onPress={openCreateGroupModal}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 10,
                  backgroundColor: palette.accent,
                }}
              >
                <MaterialIcons name="create-new-folder" size={16} color="#fff" />
                <Text
                  style={{
                    color: "#fff",
                    fontFamily: Fonts.rounded,
                    fontWeight: "600",
                    fontSize: 13,
                  }}
                >
                  Group
                </Text>
              </Pressable>
              <Pressable
                accessibilityLabel="Cancel selection"
                onPress={exitTodoSelection}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MaterialIcons name="close" size={18} color={palette.text} />
              </Pressable>
            </View>
          ) : (
          <View
            style={[
              styles.searchWrap,
              { backgroundColor: palette.panel },
            ]}
          >
            <MaterialIcons color={palette.muted} name="search" size={18} />
            {activeSection === "notes" ? (
            <TextInput
              onChangeText={entities.setNoteSearch}
              placeholder="Search notes..."
              placeholderTextColor={palette.muted}
              style={[styles.searchInput, { color: palette.text }]}
              value={entities.noteSearch}
            />
          ) : null}
          {activeSection === "todos" ? (
            <TextInput
              onChangeText={entities.setTodoSearch}
              placeholder="Search tasks..."
              placeholderTextColor={palette.muted}
              style={[styles.searchInput, { color: palette.text }]}
              value={entities.todoSearch}
            />
          ) : null}
          {activeSection === "shopping" ? (
            <TextInput
              onChangeText={entities.setShoppingSearch}
              placeholder="Search shopping..."
              placeholderTextColor={palette.muted}
              style={[styles.searchInput, { color: palette.text }]}
              value={entities.shoppingSearch}
            />
          ) : null}
          {activeSection === "links" ? (
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={entities.setLinkSearch}
              placeholder="Search links..."
              placeholderTextColor={palette.muted}
              style={[styles.searchInput, { color: palette.text }]}
              value={entities.linkSearch}
            />
          ) : null}
          </View>
          )
        ) : null}

        <PanGestureHandler
          activeOffsetX={[-30, 30]}
          failOffsetY={[-15, 15]}
          onHandlerStateChange={onSectionSwipeStateChange}
        >
          <View style={styles.flex}>
            {activeSection === "recipes" ? (
              <RecipeList
                recipes={recipesApi.recipes}
                isHydrated={isHydrated}
                palette={palette}
                onOpen={(recipe) =>
                  router.push({ pathname: "/recipe/[id]", params: { id: recipe.id } })
                }
                onDelete={recipesApi.deleteRecipe}
              />
            ) : (
              <EntityList
                activeSection={activeSection}
                isHydrated={isHydrated}
                palette={palette}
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
                  setItemModalOpen(true);
                }}
                onDeleteLink={entities.deleteLink}
                onOpenGroupActions={setGroupActionsId}
              />
            )}
          </View>
        </PanGestureHandler>

        <Pressable
          onPress={openComposer}
          style={[styles.fabButton, { backgroundColor: palette.accent }]}
        >
          <MaterialIcons color="#fff" name="add" size={26} />
        </Pressable>

        <AppFooter
          activeKey={activeSection}
          palette={palette}
          onPress={onFooterPress}
        />

        <AddItemModal
          visible={itemModalOpen}
          activeSection={activeSection}
          palette={palette}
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
          palette={palette}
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
          palette={palette}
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

        <View
          style={[
            StyleSheet.absoluteFill,
            { pointerEvents: menuOpen ? "auto" : "none" },
          ]}
        >
          <Animated.View
            style={[
              styles.menuOverlay,
              { backgroundColor: palette.overlay, opacity: menuOverlayOpacity },
            ]}
          >
            <Pressable onPress={() => setMenuOpen(false)} style={styles.flex} />
          </Animated.View>
          <Animated.View
            style={[
              styles.drawer,
              {
                backgroundColor: palette.panel,
                boxShadow: '4px 0px 16px rgba(0, 0, 0, 0.14)',
                elevation: 10,
                transform: [{ translateX: menuTranslateX }],
              },
            ]}
          >
            <ScrollView
              contentContainerStyle={{ gap: 8, paddingBottom: 32 }}
              showsVerticalScrollIndicator={false}
            >
            <Text
              style={[
                styles.drawerTitle,
                { color: palette.text, fontFamily: Fonts.rounded },
              ]}
            >
              Functionalities
            </Text>
            {(Object.keys(sectionMeta) as SectionKey[]).map((sectionKey) => {
              const active = sectionKey === activeSection;
              const meta = sectionMeta[sectionKey];
              return (
                <Pressable
                  key={sectionKey}
                  onPress={() => switchSection(sectionKey)}
                  style={[
                    styles.drawerItem,
                    {
                      backgroundColor: active
                        ? palette.accentSoft
                        : palette.panelSoft,
                    },
                  ]}
                >
                  <MaterialIcons
                    color={active ? palette.accent : palette.muted}
                    name={meta.icon}
                    size={20}
                  />
                  <Text
                    style={[
                      styles.drawerItemText,
                      { color: active ? palette.text : palette.muted },
                    ]}
                  >
                    {meta.title}
                  </Text>
                </Pressable>
              );
            })}

            <View
              style={[styles.drawerBlock, { borderTopColor: palette.border }]}
            >
              <Text style={[styles.drawerBlockTitle, { color: palette.text }]}>
                Theme
              </Text>
              <Pressable
                onPress={() => {
                  setMenuOpen(false);
                  router.push("/themes");
                }}
                style={[
                  styles.drawerItem,
                  { backgroundColor: palette.panelSoft },
                ]}
              >
                <MaterialIcons color={palette.muted} name="palette" size={20} />
                <View style={styles.drawerThemeActionTextWrap}>
                  <Text
                    style={[styles.drawerItemText, { color: palette.text }]}
                  >
                    Theme Settings
                  </Text>
                  <Text
                    style={[
                      styles.drawerThemeActionSubtext,
                      { color: palette.muted },
                    ]}
                  >
                    {activeTheme.title} | {preferences.mode}
                  </Text>
                </View>
              </Pressable>
            </View>

            <View
              style={[styles.drawerBlock, { borderTopColor: palette.border }]}
            >
              <Text style={[styles.drawerBlockTitle, { color: palette.text }]}>
                Backup
              </Text>
              <Pressable
                onPress={() => {
                  setMenuOpen(false);
                  router.push("/sync");
                }}
                style={[
                  styles.drawerItem,
                  { backgroundColor: palette.panelSoft },
                ]}
              >
                <MaterialIcons
                  color={palette.muted}
                  name={driveSync.status === "signed-out" ? "cloud-off" : "cloud-done"}
                  size={20}
                />
                <View style={styles.drawerThemeActionTextWrap}>
                  <Text
                    style={[styles.drawerItemText, { color: palette.text }]}
                  >
                    Backup & Sync
                  </Text>
                  <Text
                    style={[
                      styles.drawerThemeActionSubtext,
                      { color: palette.muted },
                    ]}
                  >
                    {driveSync.status === "signed-out"
                      ? "Google Drive | not connected"
                      : driveSync.status === "syncing"
                        ? "Syncing..."
                        : driveSync.status === "error"
                          ? "Sync error"
                          : "Google Drive | connected"}
                  </Text>
                </View>
              </Pressable>
            </View>
            </ScrollView>
          </Animated.View>
        </View>
      </View>
    </SafeAreaView>
  );
}
