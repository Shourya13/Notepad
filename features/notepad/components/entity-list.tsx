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
import {
    formatLinkLabel,
    formatShortDate,
    getAppDeepLink,
    getLinkHost,
    toOpenableUrl,
} from "../utils";

import { Fonts } from "@/constants/theme";
import { UiPalette } from "@/lib/themes";
import { entityListStyles as styles } from "./entity-list.styles";
import { EmptyState } from "./empty-state";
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
      onCheckPress={() => onToggleTodo(item.id)}
      title={item.title || "Untitled task"}
      timestamp={formatShortDate(item.updatedAt)}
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
          <EmptyState icon="hourglass-empty" title="Loading..." palette={palette} />
        )}

        {/* NOTES SECTION */}
        {isHydrated && activeSection === "notes" && (
          <>
            {notes.length === 0 ? (
              <EmptyState
                icon={deferredNoteSearch ? "search-off" : "sticky-note-2"}
                title={deferredNoteSearch ? "No matching notes" : "No notes yet"}
                hint={
                  deferredNoteSearch
                    ? "Try a different word."
                    : "Tap the + button to write your first note."
                }
                palette={palette}
              />
            ) : (
              notes.map((item) => (
                <SwipeableCard
                  key={item.id}
                  id={item.id}
                  serifTitle
                  title={item.title || "Untitled note"}
                  subtitle={item.body?.trim().slice(0, 160) || "No text yet"}
                  subtitleLines={2}
                  timestamp={formatShortDate(item.updatedAt)}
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
              <EmptyState
                icon={deferredTodoSearch ? "search-off" : "checklist"}
                title={deferredTodoSearch ? "No matching tasks" : "Nothing to do"}
                hint={
                  deferredTodoSearch
                    ? "Try a different word."
                    : "Tap the + button to add what you need to do."
                }
                palette={palette}
              />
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
                          { backgroundColor: palette.accentSoft },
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
                                ? "No tasks in this group"
                                : `${openCount} to do, ${doneCount} done`}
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
              <EmptyState
                icon={deferredShoppingSearch ? "search-off" : "shopping-cart"}
                title={deferredShoppingSearch ? "No matching items" : "List is empty"}
                hint={
                  deferredShoppingSearch
                    ? "Try a different word."
                    : "Tap the + button to start your shopping list."
                }
                palette={palette}
              />
            ) : (
              shoppingItems.map((item) => (
                <SwipeableCard
                  key={item.id}
                  id={item.id}
                  title={item.label || "Untitled item"}
                  meta={item.quantity || undefined}
                  timestamp={formatShortDate(item.updatedAt)}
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
              <EmptyState
                icon={deferredLinkSearch ? "search-off" : "link"}
                title={deferredLinkSearch ? "No matching links" : "No links saved"}
                hint={
                  deferredLinkSearch
                    ? "Try a different word."
                    : "Tap the + button, or share a link from any app and choose Notepad."
                }
                palette={palette}
              />
            ) : (
              links.map((item) => {
                const description = item.description?.trim();
                const url = item.url?.trim();
                return (
                  <SwipeableCard
                    key={item.id}
                    id={item.id}
                    leadingText={url ? getLinkHost(url).charAt(0) || "#" : "#"}
                    title={description || (url ? formatLinkLabel(url) : "Untitled link")}
                    subtitle={url ? formatLinkLabel(url) : "No link yet"}
                    timestamp={formatShortDate(item.updatedAt)}
                    palette={palette}
                    onPress={() => (url ? openLink(url) : onEditLink(item))}
                    onLeftSwipe={() => onDeleteLink(item.id)}
                    showDoneAction={false}
                    trailingAction={{
                      icon: "edit",
                      accessibilityLabel: "Edit link",
                      onPress: () => onEditLink(item),
                    }}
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
