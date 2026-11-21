import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Recipe } from "@/features/recipes/types";
import { ThemeId, ThemeMode } from "@/lib/themes";

export type SectionKey = "notes" | "todos" | "shopping" | "links" | "recipes";

export type NoteItem = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type TodoItem = {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
  updatedAt: string;
  groupId?: string;
};

export type TodoGroup = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ShoppingItem = {
  id: string;
  label: string;
  quantity?: string;
  createdAt: string;
  updatedAt: string;
};

export type LinkItem = {
  id: string;
  url: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type ThemePreferences = {
  themeId: ThemeId;
  mode: ThemeMode;
};

// id -> ISO time of deletion. Lets deletions propagate through Drive sync.
export type Tombstones = Record<string, string>;

export type AppStore = {
  notes: NoteItem[];
  todos: TodoItem[];
  todoGroups: TodoGroup[];
  shopping: ShoppingItem[];
  links: LinkItem[];
  recipes: Recipe[];
  tombstones: Tombstones;
  preferences: ThemePreferences;
};

export const sectionMeta: Record<
  SectionKey,
  { title: string; icon: keyof typeof MaterialIcons.glyphMap }
> = {
  notes: {
    title: "Notepad",
    icon: "sticky-note-2",
  },
  todos: {
    title: "Todo List",
    icon: "checklist",
  },
  shopping: {
    title: "Shopping List",
    icon: "shopping-cart",
  },
  links: {
    title: "Links",
    icon: "link",
  },
  recipes: {
    title: "Recipes",
    icon: "restaurant-menu",
  },
};
