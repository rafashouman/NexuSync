"use client";

/**
 * Sacola da Vortex guardada no navegador do cliente, para sobreviver à troca entre vitrine e página de peça.
 * Sem armazenamento disponível (navegação privada), vale só enquanto a página está aberta.
 */
import { useSyncExternalStore } from "react";
import { PRODUCTS, SIZES, type ProductItem, type SizeType } from "./products";

export const MAX_QTY = 10;
export const TEXT_MAX = 120;

export type BagItem = { slug: string; size: SizeType | null; color: string; qty: number };
export type Receive = "entrega" | "retirada" | null;
export type Customer = { name: string; receive: Receive; zip: string; address: string; note: string };
type Bag = { items: BagItem[]; customer: Customer };

const KEY = "vortex-sacola-v1";
const NO_CUSTOMER: Customer = { name: "", receive: null, zip: "", address: "", note: "" };
const EMPTY: Bag = { items: [], customer: NO_CUSTOMER };

export const itemKey = (item: Pick<BagItem, "slug" | "size" | "color">) => `${item.slug}|${item.size ?? "U"}|${item.color}`;

const text = (value: unknown) => (typeof value === "string" ? value.slice(0, TEXT_MAX) : "");

/** Descarta o que estiver inválido ou o que saiu do catálogo. */
function read(): Bag {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "null");
    const items: BagItem[] = [];
    for (const raw of Array.isArray(data?.items) ? data.items : []) {
      const product = PRODUCTS.find((p) => p.slug === raw?.slug);
      if (!product) continue;
      const size = product.sizes ? (SIZES.includes(raw.size) ? (raw.size as SizeType) : null) : null;
      if (product.sizes && !size) continue;
      if (!product.colors.some((c) => c.name === raw.color)) continue;
      if (!Number.isInteger(raw.qty) || raw.qty < 1) continue;
      const item = { slug: product.slug, size, color: raw.color as string, qty: Math.min(MAX_QTY, raw.qty as number) };
      if (!items.some((i) => itemKey(i) === itemKey(item))) items.push(item);
    }
    const c = data?.customer ?? {};
    return {
      items,
      customer: {
        name: text(c.name),
        receive: c.receive === "entrega" || c.receive === "retirada" ? c.receive : null,
        zip: text(c.zip).slice(0, 10),
        address: text(c.address),
        note: text(c.note),
      },
    };
  } catch {
    return EMPTY;
  }
}

let cache: Bag | null = null;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= read());

function write(next: Bag) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Navegação privada: a sacola segue na memória.
  }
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

export const useBag = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

const noop = () => () => {};
/** `false` no HTML do servidor: evita piscar "sacola vazia" antes de ler a sacola salva. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function addToBag(product: ProductItem, size: SizeType | null, color: string) {
  const bag = snapshot();
  const item: BagItem = { slug: product.slug, size: product.sizes ? size : null, color, qty: 1 };
  const key = itemKey(item);
  const items = bag.items.some((i) => itemKey(i) === key)
    ? bag.items.map((i) => (itemKey(i) === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + 1) } : i))
    : [...bag.items, item];
  write({ ...bag, items });
}

/** Menos de 1 tira a peça da sacola. */
export function changeQty(key: string, delta: number) {
  const bag = snapshot();
  const items = bag.items.flatMap((i) => {
    if (itemKey(i) !== key) return [i];
    const qty = i.qty + delta;
    return qty < 1 ? [] : [{ ...i, qty: Math.min(MAX_QTY, qty) }];
  });
  write({ ...bag, items });
}

export function setCustomer(patch: Partial<Customer>) {
  const bag = snapshot();
  const customer = { ...bag.customer, ...patch };
  for (const key of ["name", "zip", "address", "note"] as const) customer[key] = customer[key].slice(0, TEXT_MAX);
  write({ ...bag, customer });
}

/** Esvazia as peças; nome e endereço ficam para o próximo pedido. */
export const clearBag = () => write({ ...snapshot(), items: [] });
