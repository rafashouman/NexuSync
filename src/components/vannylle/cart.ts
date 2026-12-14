"use client";

import { useSyncExternalStore } from "react";
import { MAX_QTY, productById, type CartItem, type SizeId } from "./menu";

/** Sacola guardada no navegador de quem está encomendando, para não perder a escolha ao recarregar. */
const KEY = "vannylle:sacola:v1";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cache: CartItem[] | null = null;

function valid(value: unknown): value is CartItem {
  const item = value as CartItem;
  return Boolean(item) && typeof item.id === "string" && typeof item.size === "string" && Number.isInteger(item.qty) && item.qty > 0;
}

function read(): CartItem[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed)
      ? parsed.filter(valid).filter((i) => productById(i.id)?.sizes.some((s) => s.id === i.size))
      : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: CartItem[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* Navegação privada: a sacola vale só nesta visita. */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function addToCart(id: string, size: SizeId, qty = 1) {
  const items = read();
  const found = items.find((i) => i.id === id && i.size === size);
  write(
    found
      ? items.map((i) => (i === found ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
      : [...items, { id, size, qty: Math.min(MAX_QTY, qty) }],
  );
}

export function setQty(id: string, size: SizeId, qty: number) {
  write(qty <= 0 ? read().filter((i) => !(i.id === id && i.size === size)) : read().map((i) => (i.id === id && i.size === size ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)));
}

export const clearCart = () => write([]);
