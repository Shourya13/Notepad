import { AppStore, Tombstones } from './types';

import { DEFAULT_THEME_PREFERENCES, normalizeThemePreferences } from '@/lib/themes';

export const createEmptyStore = (): AppStore => ({
  notes: [],
  todos: [],
  todoGroups: [],
  shopping: [],
  links: [],
  recipes: [],
  tombstones: {},
  preferences: DEFAULT_THEME_PREFERENCES,
});

const asArray = <T,>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);

export const normalizeStore = (parsed: Partial<AppStore> | null | undefined): AppStore => {
  const tombstones: Tombstones = {};
  const rawTombstones: unknown = parsed?.tombstones;
  if (rawTombstones && typeof rawTombstones === 'object' && !Array.isArray(rawTombstones)) {
    for (const [id, deletedAt] of Object.entries(rawTombstones)) {
      if (typeof deletedAt === 'string') {
        tombstones[id] = deletedAt;
      }
    }
  }

  return {
    notes: asArray(parsed?.notes),
    todos: asArray(parsed?.todos),
    todoGroups: asArray(parsed?.todoGroups),
    shopping: asArray(parsed?.shopping),
    links: asArray(parsed?.links),
    recipes: asArray(parsed?.recipes),
    tombstones,
    preferences: normalizeThemePreferences(parsed?.preferences),
  };
};

export const addTombstones = (tombstones: Tombstones, ids: string[]): Tombstones => {
  const deletedAt = new Date().toISOString();
  const next = { ...tombstones };
  for (const id of ids) {
    next[id] = deletedAt;
  }
  return next;
};

export const nowIso = () => new Date().toISOString();

export const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const reorderWithUpdate = <T extends { id: string }>(collection: T[], updatedItem: T): T[] => [
  updatedItem,
  ...collection.filter((item) => item.id !== updatedItem.id),
];

export const formatTime = (isoDate: string) => {
  const date = new Date(isoDate);
  return date.toLocaleString();
};

// Short, human date for list rows: "3:42 PM" today, "12 Mar" this year, else "12 Mar 2025".
export const formatShortDate = (isoDate: string) => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
};

// "https://www.example.com/a/b/" -> "example.com/a/b"
export const formatLinkLabel = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

export const getLinkHost = (url: string) => formatLinkLabel(url).split(/[/?#]/)[0];

export const toOpenableUrl = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
};

// Best-effort mapping from a normal http(s) URL to a native-app deep link for
// popular services. Returns `null` when we don't have a mapping — callers
// should fall back to opening the original URL in the default browser.
export const getAppDeepLink = (url: string): string | null => {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
  const path = parsed.pathname || "/";
  const search = parsed.search || "";

  // YouTube / youtu.be
  if (host === "youtube.com" || host === "m.youtube.com") {
    const videoId = parsed.searchParams.get("v");
    if (videoId) return `vnd.youtube:${videoId}`;
    return `youtube:/${path}${search}`;
  }
  if (host === "youtu.be") {
    const videoId = path.replace(/^\//, "");
    if (videoId) return `vnd.youtube:${videoId}`;
  }

  // Twitter / X — universal scheme
  if (host === "twitter.com" || host === "x.com" || host === "mobile.twitter.com") {
    const parts = path.split("/").filter(Boolean);
    if (parts.length >= 3 && parts[1] === "status") {
      return `twitter://status?id=${parts[2]}`;
    }
    if (parts.length >= 1) {
      return `twitter://user?screen_name=${parts[0]}`;
    }
  }

  // Reddit — the app registers the reddit:// scheme mirroring web paths.
  if (host === "reddit.com" || host === "old.reddit.com" || host === "new.reddit.com") {
    return `reddit:/${path}${search}`;
  }

  // Facebook — opens web content inside the FB app's in-app browser.
  if (host === "facebook.com" || host === "m.facebook.com" || host === "fb.com") {
    return `fb://facewebmodal/f?href=${encodeURIComponent(url)}`;
  }

  // Instagram
  if (host === "instagram.com") {
    const parts = path.split("/").filter(Boolean);
    if ((parts[0] === "p" || parts[0] === "reel") && parts[1]) {
      return `instagram://media?shortcode=${parts[1]}`;
    }
    if (parts[0]) {
      return `instagram://user?username=${parts[0]}`;
    }
  }

  // LinkedIn
  if (host === "linkedin.com") {
    return `linkedin:/${path}`;
  }

  // Spotify
  if (host === "open.spotify.com" || host === "spotify.com") {
    const stripped = path.replace(/^\//, "").replace(/\//g, ":");
    if (stripped) return `spotify:${stripped}`;
  }

  // WhatsApp
  if (host === "wa.me") {
    const phone = path.replace(/^\//, "");
    if (phone) return `whatsapp://send?phone=${phone}${search}`;
  }
  if (host === "api.whatsapp.com" || host === "chat.whatsapp.com") {
    return `whatsapp://${path.replace(/^\//, "")}${search}`;
  }

  // Telegram
  if (host === "t.me" || host === "telegram.me") {
    return `tg:/${path}${search}`;
  }

  return null;
};
