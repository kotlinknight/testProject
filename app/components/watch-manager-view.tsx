"use client";

import { FormEvent, useMemo, useState } from "react";
import { useWatchItems } from "../hooks/use-watch-items";
import {
  statusConfig,
  type WatchItem,
  type WatchStatus,
  type WatchType,
} from "../lib/watch-store";

type ViewMode = "dashboard" | "library" | "favorites" | "in-progress";

export function WatchManagerView({
  title,
  description,
  view,
}: {
  title: string;
  description: string;
  view: ViewMode;
}) {
  const {
    hasHydrated,
    items,
    stats,
    addItem,
    setStatus,
    setProgress,
    toggleFavorite,
    removeItem,
    resetToDefaults,
  } = useWatchItems();

  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<WatchType>("movie");

  const favorites = useMemo(
    () => items.filter((item) => item.favorite),
    [items],
  );

  const filteredItems = useMemo(() => {
    if (view === "favorites") {
      return items.filter((item) => item.favorite);
    }
    if (view === "in-progress") {
      return items.filter((item) => item.status === "watching");
    }
    if (view === "library") {
      return items;
    }
    return items;
  }, [items, view]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addItem(newTitle, newType);
    setNewTitle("");
    setNewType("movie");
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-8 lg:px-14">
      <div className="pointer-events-none absolute left-0 top-0 h-52 w-52 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-sky-200/50 blur-3xl" />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 pb-12">
        <header className="rounded-3xl border border-white/60 bg-white/75 p-6 shadow-[0_20px_70px_-35px_rgba(20,50,80,0.5)] backdrop-blur">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            {description}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-slate-900">
              Add New Item
            </h2>
            <button
              type="button"
              onClick={resetToDefaults}
              className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              Reset Demo Data
            </button>
          </div>

          <form
            className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_auto]"
            onSubmit={onSubmit}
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

        {view === "dashboard" && favorites.length > 0 && (
          <section className="rounded-3xl border border-rose-100 bg-rose-50/80 p-5 sm:p-6">
            <h2 className="text-xl font-extrabold text-rose-900">
              Favorite Picks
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

        {!hasHydrated && (
          <p className="rounded-xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-600">
            Loading your watch library...
          </p>
        )}

        {view === "dashboard" ? (
          <section className="grid gap-4 xl:grid-cols-3">
            {statusConfig.map((status) => {
              const list = items.filter((item) => item.status === status.key);
              return (
                <StatusColumn
                  key={status.key}
                  status={status}
                  items={list}
                  setStatus={setStatus}
                  setProgress={setProgress}
                  toggleFavorite={toggleFavorite}
                  removeItem={removeItem}
                />
              );
            })}
          </section>
        ) : (
          <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredItems.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-300 px-3 py-5 text-center text-sm text-slate-500 md:col-span-2 xl:col-span-3">
                No items in this section yet.
              </p>
            )}
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                setStatus={setStatus}
                setProgress={setProgress}
                toggleFavorite={toggleFavorite}
                removeItem={removeItem}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

function StatusColumn({
  status,
  items,
  setStatus,
  setProgress,
  toggleFavorite,
  removeItem,
}: {
  status: { key: WatchStatus; label: string; helper: string };
  items: WatchItem[];
  setStatus: (id: string, status: WatchStatus) => void;
  setProgress: (id: string, progress: number) => void;
  toggleFavorite: (id: string) => void;
  removeItem: (id: string) => void;
}) {
  return (
    <div className="rounded-3xl border border-white/60 bg-white/85 p-4 shadow-[0_20px_40px_-30px_rgba(30,41,59,0.8)]">
      <h3 className="text-lg font-black text-slate-900">{status.label}</h3>
      <p className="mt-1 text-sm text-slate-600">{status.helper}</p>

      <div className="mt-4 flex flex-col gap-3">
        {items.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 px-3 py-5 text-center text-sm text-slate-500">
            No items here yet.
          </p>
        )}

        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            setStatus={setStatus}
            setProgress={setProgress}
            toggleFavorite={toggleFavorite}
            removeItem={removeItem}
          />
        ))}
      </div>
    </div>
  );
}

function ItemCard({
  item,
  setStatus,
  setProgress,
  toggleFavorite,
  removeItem,
}: {
  item: WatchItem;
  setStatus: (id: string, status: WatchStatus) => void;
  setProgress: (id: string, progress: number) => void;
  toggleFavorite: (id: string) => void;
  removeItem: (id: string) => void;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-bold text-slate-900">{item.title}</h4>
          <p className="text-sm capitalize text-slate-600">{item.type}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(item.id)}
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
          setStatus(item.id, event.target.value as WatchStatus)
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
            setProgress(item.id, Number.parseInt(event.target.value, 10))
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
