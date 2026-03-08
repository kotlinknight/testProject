"use client";

import { useEffect, useMemo, useState } from "react";
import {
  clampProgress,
  defaultItems,
  readItemsFromStorage,
  type WatchItem,
  type WatchStatus,
  writeItemsToStorage,
} from "../lib/watch-store";

export function useWatchItems() {
  const [items, setItems] = useState<WatchItem[]>(() => readItemsFromStorage());
  const hasHydrated = true;

  useEffect(() => {
    writeItemsToStorage(items);
  }, [items]);

  const stats = useMemo(() => {
    const wishlist = items.filter((item) => item.status === "wishlist").length;
    const watching = items.filter((item) => item.status === "watching").length;
    const completed = items.filter(
      (item) => item.status === "completed",
    ).length;
    const favorites = items.filter((item) => item.favorite).length;

    return { wishlist, watching, completed, favorites };
  }, [items]);

  const addItem = (title: string, type: "movie" | "series") => {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }

    const item: WatchItem = {
      id: crypto.randomUUID(),
      title: trimmed,
      type,
      status: "wishlist",
      progress: 0,
      favorite: false,
      createdAt: new Date().toISOString(),
    };

    setItems((current) => [item, ...current]);
  };

  const updateItem = (id: string, patch: Partial<WatchItem>) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const next = { ...item, ...patch };

        if (patch.progress !== undefined && next.progress >= 100) {
          next.status = "completed";
        }

        if (patch.status === "completed" && next.progress < 100) {
          next.progress = 100;
        }

        if (patch.status === "wishlist" && next.progress >= 100) {
          next.progress = 0;
        }

        return next;
      }),
    );
  };

  const setStatus = (id: string, status: WatchStatus) => {
    updateItem(id, { status });
  };

  const setProgress = (id: string, progress: number) => {
    updateItem(id, { progress: clampProgress(progress) });
  };

  const toggleFavorite = (id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item,
      ),
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const resetToDefaults = () => {
    setItems(defaultItems);
  };

  return {
    hasHydrated,
    items,
    stats,
    addItem,
    setStatus,
    setProgress,
    toggleFavorite,
    removeItem,
    resetToDefaults,
  };
}
