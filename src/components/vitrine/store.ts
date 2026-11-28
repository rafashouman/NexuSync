"use client";

import { useSyncExternalStore } from "react";
import { PRODUCTS, type Product } from "./data";

/** Edições do "modo dona" (preço e esgotado). Na demonstração ficam só no localStorage de quem testa. */
type Edits = Record<string, { price?: number; soldOut?: boolean }>;

const KEY = "nexusync:vitrine-pitanga:v1";
const listeners = new Set<() => void>();
let cache: Product[] | null = null;

function apply(edits: Edits): Product[] {
  return PRODUCTS.map((p) => {
    const e = edits[p.id];
    if (!e) return p;
    return {
      ...p,
      price: typeof e.price === "number" && e.price > 0 ? e.price : p.price,
      soldOut: typeof e.soldOut === "boolean" ? e.soldOut : p.soldOut,
    };
  });
}

function readEdits(): Edits {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? (parsed as Edits) : {};
  } catch {
    return {};
  }
}

function read(): Product[] {
  if (!cache) cache = apply(readEdits());
  return cache;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useVitrineProducts() {
  return useSyncExternalStore(subscribe, read, () => PRODUCTS);
}

export function editProduct(id: string, change: { price?: number; soldOut?: boolean }) {
  const edits = readEdits();
  edits[id] = { ...edits[id], ...change };
  cache = apply(edits);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(edits));
  } catch {
    /* Navegação privada: a mudança vale só nesta aba. */
  }
  notify();
}

export function resetVitrine() {
  cache = PRODUCTS;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* Navegação privada */
  }
  notify();
}
