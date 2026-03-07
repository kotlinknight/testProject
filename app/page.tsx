"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type WatchType = "movie" | "series";
type WatchStatus = "wishlist" | "watching" | "completed";

type WatchItem = {
  id: string;
  title: string;
  type: WatchType;
  status: WatchStatus;
  progress: number;
  favorite: boolean;
  createdAt: string;
};

const STORAGE_KEY = "watch-manager-items-v1";

const statusConfig: { key: WatchStatus; label: string; helper: string }[] = [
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

const defaultItems: WatchItem[] = [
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

function clampProgress(value: number) {
  return Math.min(100, Math.max(0, Number.isNaN(value) ? 0 : value));
}

export default function Home() {
  const [items, setItems] = useState<WatchItem[]>([]);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<WatchType>("movie");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      setItems(defaultItems);
      setHasHydrated(true);
      return;
    }

    try {
      const parsed = JSON.parse(saved) as WatchItem[];
      if (Array.isArray(parsed)) {
        setItems(parsed);
      } else {
        setItems(defaultItems);
      }
    } catch {
      setItems(defaultItems);
    } finally {
      setHasHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hasHydrated, items]);

  const stats = useMemo(() => {
    const wishlist = items.filter((item) => item.status === "wishlist").length;
    const watching = items.filter((item) => item.status === "watching").length;
    const completed = items.filter(
      (item) => item.status === "completed",
    ).length;
    const favorites = items.filter((item) => item.favorite).length;

    return { wishlist, watching, completed, favorites };
  }, [items]);

  const favorites = useMemo(
    () => items.filter((item) => item.favorite),
    [items],
  );

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = newTitle.trim();
    if (!title) {
      return;
    }

    const item: WatchItem = {
      id: crypto.randomUUID(),
      title,
      type: newType,
      status: "wishlist",
      progress: 0,
      favorite: false,
      createdAt: new Date().toISOString(),
    };

    setItems((current) => [item, ...current]);
    setNewTitle("");
    setNewType("movie");
  };

  const updateItem = (id: string, patch: Partial<WatchItem>) => {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) {
          return item;
        }

        const next = { ...item, ...patch };

        // Keep status and progress in sync for a cleaner user flow.
        if (patch.progress !== undefined && next.progress >= 100) {
          next.status = "completed";
        }
        if (patch.status === "completed" && next.progress < 100) {
          next.progress = 100;
        }

        return next;
      }),
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-8 lg:px-14">
      <div className="pointer-events-none absolute -left-12 top-8 h-48 w-48 rounded-full bg-[radial-gradient(circle,#ffe08a_0%,#ffe08a00_70%)]" />
      <div className="pointer-events-none absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,#9fd3ff_0%,#9fd3ff00_70%)]" />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="rounded-3xl border border-white/50 bg-white/75 p-6 shadow-[0_20px_80px_-35px_rgba(20,50,80,0.5)] backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-700/90">
            Watch Managerss
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
            Movies and Series Dashboard
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Track what you wish to watch, what you are currently watching, what
            you completed, and your all-time favorites.
          </p>
        </header>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Wish to Watch"
            value={stats.wishlist}
            color="amber"
          />
          <StatCard
            label="Currently Watching"
            value={stats.watching}
            color="sky"
          />
          <StatCard label="Completed" value={stats.completed} color="emerald" />
          <StatCard label="Favorites" value={stats.favorites} color="rose" />
        </section>

        <section className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-[0_18px_48px_-32px_rgba(17,24,39,0.7)] backdrop-blur sm:p-6">
          <h2 className="text-xl font-extrabold text-slate-900">
            Add New Item
          </h2>
          <form
            className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_auto]"
            onSubmit={addItem}
          >
            <input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder="Enter movie or series title"
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none ring-sky-300 transition focus:ring-2"
            />
            <select
              value={newType}
              onChange={(event) => setNewType(event.target.value as WatchType)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 outline-none ring-sky-300 transition focus:ring-2"
            >
              <option value="movie">Movie</option>
              <option value="series">Series</option>
            </select>
            <button
              type="submit"
              className="h-11 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Add to Wishlist
            </button>
          </form>
        </section>

        {favorites.length > 0 && (
          <section className="rounded-3xl border border-rose-100 bg-rose-50/80 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-rose-900">
              Favorite PicksssssPSSSSSS
            </h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-rose-200/80 bg-white/80 px-4 py-3"
                >
                  <p className="font-bold text-slate-900">{item.title}</p>
                  <p className="text-sm capitalize text-slate-600">
                    {item.type} • {item.status}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="grid gap-4 xl:grid-cols-3">
          {statusConfig.map((status) => {
            const list = items.filter((item) => item.status === status.key);

            return (
              <div
                key={status.key}
                className="rounded-3xl border border-white/60 bg-white/85 p-4 shadow-[0_20px_40px_-30px_rgba(30,41,59,0.8)]"
              >
                <h3 className="text-lg font-black text-slate-900">
                  {status.label}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{status.helper}</p>

                <div className="mt-4 flex flex-col gap-3">
                  {list.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-300 px-3 py-5 text-center text-sm text-slate-500">
                      No items here yet.
                    </p>
                  )}

                  {list.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-slate-900">
                            {item.title}
                          </h4>
                          <p className="text-sm capitalize text-slate-600">
                            {item.type}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updateItem(item.id, { favorite: !item.favorite })
                          }
                          className={`rounded-lg px-2 py-1 text-xs font-bold transition ${
                            item.favorite
                              ? "bg-rose-100 text-rose-800"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {item.favorite ? "Favorited" : "Favorite"}
                        </button>
                      </div>

                      <label className="mt-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Status
                      </label>
                      <select
                        value={item.status}
                        onChange={(event) =>
                          updateItem(item.id, {
                            status: event.target.value as WatchStatus,
                          })
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm capitalize text-slate-800 outline-none ring-sky-300 transition focus:ring-2"
                      >
                        <option value="wishlist">Wishlist</option>
                        <option value="watching">Watching</option>
                        <option value="completed">Completed</option>
                      </select>

                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
                          <span>Completion</span>
                          <span>{item.progress}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={item.progress}
                          onChange={(event) =>
                            updateItem(item.id, {
                              progress: clampProgress(
                                Number.parseInt(event.target.value, 10),
                              ),
                            })
                          }
                          className="w-full accent-sky-500"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="mt-4 text-sm font-semibold text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "amber" | "sky" | "emerald" | "rose";
}) {
  const styles: Record<typeof color, string> = {
    amber: "border-amber-100 bg-amber-50/90 text-amber-900",
    sky: "border-sky-100 bg-sky-50/90 text-sky-900",
    emerald: "border-emerald-100 bg-emerald-50/90 text-emerald-900",
    rose: "border-rose-100 bg-rose-50/90 text-rose-900",
  };

  return (
    <article className={`rounded-2xl border p-4 ${styles[color]}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em]">
        {label}
      </p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </article>
  );
}
