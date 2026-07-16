import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Linking from "expo-linking";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import {
    LinkItem,
    NoteItem,
    SectionKey,
    ShoppingItem,
    TodoGroup,
    TodoItem,
} from "../types";
import { formatTime, getAppDeepLink, toOpenableUrl } from "../utils";

import { Fonts } from "@/constants/theme";
import { UiPalette } from "@/lib/themes";
import { entityListStyles as styles } from "./entity-list.styles";
import { SwipeableCard } from "./swipeable-card";

type Props = {
  activeSection: SectionKey;
  isHydrated: boolean;
  palette: UiPalette;
  notes: NoteItem[];
  todos: TodoItem[];
  todoGroups: TodoGroup[];
  todosByGroup: Record<string, TodoItem[]>;
  ungroupedTodos: TodoItem[];
  links: LinkItem[];
  shoppingItems: ShoppingItem[];
  deferredNoteSearch: string;
  deferredTodoSearch: string;
  deferredShoppingSearch: string;
  deferredLinkSearch: string;
  todoSelectionMode: boolean;
  selectedTodoIds: Set<string>;
  onEditNote: (item: NoteItem) => void;
  onDeleteNote: (id: string) => void;
  onEditTodo: (item: TodoItem) => void;
  onDeleteTodo: (id: string) => void;
  onToggleTodo: (id: string) => void;
  onEnterTodoSelection: (id: string) => void;
  onToggleTodoSelection: (id: string) => void;
  onEditShopping: (item: ShoppingItem) => void;
  onDeleteShopping: (id: string) => void;
  onEditLink: (item: LinkItem) => void;
  onDeleteLink: (id: string) => void;
  onOpenGroupActions: (groupId: string) => void;
};

export function EntityList({
  activeSection,
  isHydrated,
  palette,
  notes,
  todos,
  todoGroups,
  todosByGroup,
  ungroupedTodos,
  links,
  shoppingItems,
  deferredNoteSearch,
  deferredTodoSearch,
  deferredShoppingSearch,
  deferredLinkSearch,
  todoSelectionMode,
  selectedTodoIds,
  onEditNote,
  onDeleteNote,
  onEditTodo,
  onDeleteTodo,
  onToggleTodo,
  onEnterTodoSelection,
  onToggleTodoSelection,
  onEditShopping,
  onDeleteShopping,
  onEditLink,
  onDeleteLink,
  onOpenGroupActions,
}: Props) {
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    () => new Set(),
  );

  const toggleGroupCollapsed = (groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const renderTodoCard = (item: TodoItem) => (
    <SwipeableCard
      key={item.id}
      id={item.id}
      icon={item.done ? "task-alt" : "radio-button-unchecked"}
      iconColor={item.done ? palette.success : palette.accent}
      title={item.title || "Untitled Task"}
      subtitle={item.done ? "Completed" : "Pending"}
      timestamp={formatTime(item.updatedAt)}
      palette={palette}
      isDone={item.done}
      onPress={() =>
        todoSelectionMode ? onToggleTodoSelection(item.id) : onEditTodo(item)
      }
      onLongPress={() => onEnterTodoSelection(item.id)}
      onLeftSwipe={() => onDeleteTodo(item.id)}
      onRightSwipe={() => onToggleTodo(item.id)}
      showDoneAction={true}
      selectionMode={todoSelectionMode}
      selected={selectedTodoIds.has(item.id)}
    />
  );
  const openLink = async (url: string) => {
    const target = toOpenableUrl(url);
    if (!target) {
      return;
    }

    // Try to open the URL in the associated native app first (Facebook,
    // Reddit, YouTube, etc.). If no deep link is available or the app isn't
    // installed, fall back to the default browser.
    const deepLink = getAppDeepLink(target);
    if (deepLink) {
      try {
        const supported = await Linking.canOpenURL(deepLink);
        if (supported) {
          await Linking.openURL(deepLink);
          return;
        }
      } catch {
        // canOpenURL can throw on some platforms — fall through to browser.
      }
    }

    try {
      await Linking.openURL(target);
    } catch {
      // Invalid or unsupported links can still be edited or removed.
    }
  };

  return (
    <View style={styles.listArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Loading State */}
        {!isHydrated && (
          <View
            style={[
              styles.emptyState,
              { backgroundColor: palette.panel },
            ]}
          >
            <Text style={[styles.emptyText, { color: palette.muted }]}>
              Loading saved data...
            </Text>
          </View>
        )}

        {/* NOTES SECTION */}
        {isHydrated && activeSection === "notes" && (
          <>
            {notes.length === 0 ? (
              <View
                style={[
                  styles.emptyState,
                  { backgroundColor: palette.panel },
                ]}
              >
                <Text style={[styles.emptyText, { color: palette.muted }]}>
                  {deferredNoteSearch
                    ? "No notes match this search."
                    : "No notes yet. Tap + to add your first note."}
                </Text>
              </View>
            ) : (
              notes.map((item) => (
                <SwipeableCard
                  key={item.id}
                  id={item.id}
                  icon="sticky-note-2"
                  iconColor={palette.accent}
                  title={item.title || "Untitled Note"}
                  subtitle={item.body?.slice(0, 50) || "No content"}
                  timestamp={formatTime(item.updatedAt)}
                  palette={palette}
                  onPress={() => onEditNote(item)}
                  onLeftSwipe={() => onDeleteNote(item.id)}
                  showDoneAction={false}
                />
              ))
            )}
          </>
        )}

        {/* TODOS SECTION */}
        {isHydrated && activeSection === "todos" && (
          <>
            {todos.length === 0 ? (
              <View
                style={[
                  styles.emptyState,
                  { backgroundColor: palette.panel },
                ]}
              >
                <Text style={[styles.emptyText, { color: palette.muted }]}>
                  {deferredTodoSearch
                    ? "No tasks match this search."
                    : "No tasks yet. Tap + to add your first task."}
                </Text>
              </View>
            ) : (
              <>
                {todoGroups.map((group) => {
                  const groupTodos = todosByGroup[group.id] ?? [];
                  // Hide groups that have no matches during an active search.
                  if (deferredTodoSearch && groupTodos.length === 0) {
                    return null;
                  }
                  const doneCount = groupTodos.filter((t) => t.done).length;
                  const openCount = groupTodos.length - doneCount;
                  const isCollapsed = collapsedGroups.has(group.id);
                  return (
                    <View key={group.id} style={styles.groupBlock}>
                      <View
                        style={[
                          styles.groupHeader,
                          { backgroundColor: palette.panelSoft },
                        ]}
                      >
                        <Pressable
                          onPress={() => toggleGroupCollapsed(group.id)}
                          style={styles.groupHeaderMain}
                          android_ripple={{ color: palette.border }}
                        >
                          <MaterialIcons
                            name={isCollapsed ? "chevron-right" : "expand-more"}
                            size={22}
                            color={palette.muted}
                          />
                          <View style={styles.groupTitleBlock}>
                            <Text
                              style={[
                                styles.groupTitle,
                                {
                                  color: palette.text,
                                  fontFamily: Fonts.rounded,
                                },
                              ]}
                              numberOfLines={1}
                            >
                              {group.title}
                            </Text>
                            <Text
                              style={[
                                styles.groupMeta,
                                {
                                  color: palette.muted,
                                  fontFamily: Fonts.sans,
                                },
                              ]}
                            >
                              {groupTodos.length === 0
                                ? "Empty group"
                                : `${openCount} open · ${doneCount} done`}
                            </Text>
                          </View>
                        </Pressable>
                        <Pressable
                          accessibilityLabel="Group actions"
                          onPress={() => onOpenGroupActions(group.id)}
                          style={styles.groupMenuButton}
                          android_ripple={{ color: palette.border, borderless: true }}
                        >
                          <MaterialIcons
                            name="more-vert"
                            size={20}
                            color={palette.muted}
                          />
                        </Pressable>
                      </View>
                      {!isCollapsed && groupTodos.length > 0 ? (
                        <View style={styles.groupItems}>
                          {groupTodos.map(renderTodoCard)}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
                {ungroupedTodos.map(renderTodoCard)}
              </>
            )}
          </>
        )}

        {/* SHOPPING SECTION */}
        {isHydrated && activeSection === "shopping" && (
          <>
            {shoppingItems.length === 0 ? (
              <View
                style={[
                  styles.emptyState,
                  { backgroundColor: palette.panel },
                ]}
              >
                <Text style={[styles.emptyText, { color: palette.muted }]}>
                  {deferredShoppingSearch
                    ? "No shopping items match this search."
                    : "No shopping items yet. Tap + to add your first item."}
                </Text>
              </View>
            ) : (
              shoppingItems.map((item) => (
                <SwipeableCard
                  key={item.id}
                  id={item.id}
                  icon="shopping-cart"
                  iconColor={palette.accent}
                  title={
                    item.quantity
                      ? `${item.label || "Untitled Item"}  ·  ${item.quantity}`
                      : item.label || "Untitled Item"
                  }
                  subtitle="Shopping item"
                  timestamp={formatTime(item.updatedAt)}
                  palette={palette}
                  onPress={() => onEditShopping(item)}
                  onLeftSwipe={() => onDeleteShopping(item.id)}
                  showDoneAction={false}
                />
              ))
            )}
          </>
        )}

        {/* LINKS SECTION */}
        {isHydrated && activeSection === "links" && (
          <>
            {links.length === 0 ? (
              <View
                style={[
                  styles.emptyState,
                  { backgroundColor: palette.panel },
                ]}
              >
                <Text style={[styles.emptyText, { color: palette.muted }]}>
                  {deferredLinkSearch
                    ? "No links match this search."
                    : "No links yet. Tap + to add your first link."}
                </Text>
              </View>
            ) : (
              links.map((item) => {
                const description = item.description?.trim();
                const url = item.url?.trim();
                return (
                  <SwipeableCard
                    key={item.id}
                    id={item.id}
                    icon="link"
                    iconColor={palette.accent}
                    title={description || url || "Untitled link"}
                    subtitle={url || "No URL"}
                    timestamp={formatTime(item.updatedAt)}
                    palette={palette}
                    onPress={() => onEditLink(item)}
                    onLeftSwipe={() => onDeleteLink(item.id)}
                    showDoneAction={false}
                    trailingAction={
                      url
                        ? {
                            icon: "open-in-new",
                            accessibilityLabel: "Open link",
                            onPress: () => openLink(url),
                          }
                        : undefined
                    }
                  />
                );
              })
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
