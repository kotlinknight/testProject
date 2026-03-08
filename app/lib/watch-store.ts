export type WatchType = "movie" | "series";
export type WatchStatus = "wishlist" | "watching" | "completed";

export type WatchItem = {
  id: string;
  title: string;
  type: WatchType;
  status: WatchStatus;
  progress: number;
  favorite: boolean;
  createdAt: string;
};

export const STORAGE_KEY = "watch-manager-items-v1";

export const statusConfig: {
  key: WatchStatus;
  label: string;
  helper: string;
}[] = [
  {
    key: "wishlist",
    label: "Wish to Watch",
    helper: "Things you plan to watch soon.",
  },
  {
    key: "watching",
    label: "Currently Watching",
    helper: "Items that are in progress right now.",
  },
  {
    key: "completed",
    label: "Completed",
    helper: "Finished items ready for rewatch.",
  },
];

export const defaultItems: WatchItem[] = [
  {
    id: "seed-1",
    title: "Dune: Part Two",
    type: "movie",
    status: "wishlist",
    progress: 0,
    favorite: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "seed-2",
    title: "Severance",
    type: "series",
    status: "watching",
    progress: 42,
    favorite: true,
    createdAt: new Date().toISOString(),
  },
];

export function clampProgress(value: number) {
  return Math.min(100, Math.max(0, Number.isNaN(value) ? 0 : value));
}

export function readItemsFromStorage() {
  if (typeof window === "undefined") {
    return defaultItems;
  }

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return defaultItems;
  }

  try {
    const parsed = JSON.parse(saved) as WatchItem[];
    return Array.isArray(parsed) ? parsed : defaultItems;
  } catch {
    return defaultItems;
  }
}

export function writeItemsToStorage(items: WatchItem[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
