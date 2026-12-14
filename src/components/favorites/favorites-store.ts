"use client";

import { useSyncExternalStore } from "react";

/** A product the customer hearted, kept in this browser only (localStorage), like the cart. */
export interface Favorite {
  productId: string;
  slug: string;
  name: string;
  priceMinor: number;
  compareAtMinor: number | null;
  imageUrl: string;
}

const STORAGE_KEY = "thread-co:favorites:v1";
const EMPTY: Favorite[] = [];

let items: Favorite[] | null = null;
const listeners = new Set<() => void>();

function isFavorite(value: unknown): value is Favorite {
  const v = value as Partial<Favorite> | null;
  return (
    !!v &&
    typeof v.productId === "string" &&
    typeof v.slug === "string" &&
    typeof v.name === "string" &&
    typeof v.priceMinor === "number" &&
    typeof v.imageUrl === "string"
  );
}

function load(): Favorite[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isFavorite) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function snapshot(): Favorite[] {
  if (items === null) items = load();
  return items;
}

function write(next: Favorite[]): void {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // private mode or a full quota: the list still works for this page
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    items = load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Hearts or un-hearts a product. */
export function toggleFavorite(item: Favorite): void {
  const current = snapshot();
  write(
    current.some((f) => f.productId === item.productId)
      ? current.filter((f) => f.productId !== item.productId)
      : [item, ...current],
  );
}

export function useFavorites() {
  const list = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return {
    items: list,
    count: list.length,
    has: (productId: string) => list.some((f) => f.productId === productId),
  };
}
