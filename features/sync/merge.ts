import { AppStore, Tombstones } from '@/features/notepad/types';

const TOMBSTONE_TTL_MS = 180 * 24 * 60 * 60 * 1000;

type Entity = { id: string; updatedAt: string };

const mergeTombstones = (local: Tombstones, remote: Tombstones, now: number): Tombstones => {
  const cutoff = new Date(now - TOMBSTONE_TTL_MS).toISOString();
  const merged: Tombstones = {};
  for (const source of [local, remote]) {
    for (const [id, deletedAt] of Object.entries(source)) {
      if (deletedAt >= cutoff && (merged[id] === undefined || deletedAt > merged[id])) {
        merged[id] = deletedAt;
      }
    }
  }
  return merged;
};

// Newer `updatedAt` wins per id; ties keep the local copy. An item is dropped
// when a tombstone is at least as new as its last edit.
const mergeCollection = <T extends Entity>(local: T[], remote: T[], tombstones: Tombstones): T[] => {
  const isDeleted = (item: T) => {
    const deletedAt = tombstones[item.id];
    return deletedAt !== undefined && deletedAt >= item.updatedAt;
  };

  const remoteById = new Map(remote.map((item) => [item.id, item]));
  const seen = new Set<string>();
  const result: T[] = [];

  for (const item of local) {
    seen.add(item.id);
    const counterpart = remoteById.get(item.id);
    const winner = counterpart && counterpart.updatedAt > item.updatedAt ? counterpart : item;
    if (!isDeleted(winner)) {
      result.push(winner);
    }
  }
  for (const item of remote) {
    if (!seen.has(item.id) && !isDeleted(item)) {
      result.push(item);
    }
  }
  return result;
};

// Preferences are per-device and never synced: the local copy is kept.
export const mergeStores = (local: AppStore, remote: AppStore, now = Date.now()): AppStore => {
  const tombstones = mergeTombstones(local.tombstones, remote.tombstones, now);
  return {
    notes: mergeCollection(local.notes, remote.notes, tombstones),
    todos: mergeCollection(local.todos, remote.todos, tombstones),
    todoGroups: mergeCollection(local.todoGroups, remote.todoGroups, tombstones),
    shopping: mergeCollection(local.shopping, remote.shopping, tombstones),
    links: mergeCollection(local.links, remote.links, tombstones),
    recipes: mergeCollection(local.recipes, remote.recipes, tombstones),
    tombstones,
    preferences: local.preferences,
  };
};

const byId = <T extends { id: string }>(items: T[]) =>
  [...items].sort((a, b) => a.id.localeCompare(b.id));

const sortedTombstones = (tombstones: Tombstones) =>
  Object.fromEntries(Object.entries(tombstones).sort(([a], [b]) => a.localeCompare(b)));

export const toSyncPayload = (store: AppStore) => ({
  version: 1,
  notes: store.notes,
  todos: store.todos,
  todoGroups: store.todoGroups,
  shopping: store.shopping,
  links: store.links,
  recipes: store.recipes,
  tombstones: store.tombstones,
});

// Order-insensitive fingerprint of the synced data, used to skip no-op syncs.
export const syncSignature = (store: AppStore): string =>
  JSON.stringify({
    notes: byId(store.notes),
    todos: byId(store.todos),
    todoGroups: byId(store.todoGroups),
    shopping: byId(store.shopping),
    links: byId(store.links),
    recipes: byId(store.recipes),
    tombstones: sortedTombstones(store.tombstones),
  });
