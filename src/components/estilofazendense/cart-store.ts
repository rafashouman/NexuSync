"use client";

/**
 * Carrinho da Estilo Fazendense guardado no navegador, para sobreviver à troca entre catálogo e página de produto.
 * Sem armazenamento disponível (navegação privada), vale só enquanto a página está aberta.
 */
import { useSyncExternalStore } from "react";
import { MAX_QTY, PHONE_MAX, TEXT_MAX, type Product } from "./catalog";
import type { CartItem, Customer } from "./order";

export { MAX_QTY, PHONE_MAX, TEXT_MAX };
export type { CartItem, Customer };

type Cart = { items: CartItem[]; customer: Customer };

const KEY = "estilofazendense-carrinho-v1";
const NO_CUSTOMER: Customer = { name: "", phone: "", receive: null, address: "", note: "" };
const EMPTY: Cart = { items: [], customer: NO_CUSTOMER };

export const itemKey = (item: Pick<CartItem, "slug" | "color">) => `${item.slug}|${item.color}`;

const text = (value: unknown) => (typeof value === "string" ? value.slice(0, TEXT_MAX) : "");

/** Descarta o que estiver inválido. O que saiu do catálogo some na hora de mostrar (`cartLines`), sem apagar daqui. */
function read(): Cart {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "null");
    const items: CartItem[] = [];
    for (const raw of Array.isArray(data?.items) ? data.items : []) {
      if (typeof raw?.slug !== "string" || typeof raw.color !== "string" || raw.slug.length > 80 || raw.color.length > 40) continue;
      if (!Number.isInteger(raw.qty) || raw.qty < 1) continue;
      const item = { slug: raw.slug as string, color: raw.color as string, qty: Math.min(MAX_QTY, raw.qty as number) };
      if (!items.some((i) => itemKey(i) === itemKey(item))) items.push(item);
    }
    const c = data?.customer ?? {};
    return {
      items,
      customer: {
        name: text(c.name),
        phone: text(c.phone).slice(0, PHONE_MAX),
        receive: c.receive === "entrega" || c.receive === "retirada" ? c.receive : null,
        address: text(c.address),
        note: text(c.note),
      },
    };
  } catch {
    return EMPTY;
  }
}

let cache: Cart | null = null;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= read());

function write(next: Cart) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Navegação privada: o carrinho segue na memória.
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

export const useCart = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

const noop = () => () => {};
/** `false` no HTML do servidor: evita piscar "carrinho vazio" antes de ler o carrinho salvo. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function addToCart(product: Product, color: string) {
  const cart = snapshot();
  const item: CartItem = { slug: product.slug, color, qty: 1 };
  const key = itemKey(item);
  const items = cart.items.some((i) => itemKey(i) === key)
    ? cart.items.map((i) => (itemKey(i) === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + 1) } : i))
    : [...cart.items, item];
  write({ ...cart, items });
}

/** Menos de 1 tira o móvel do carrinho. */
export function changeQty(key: string, delta: number) {
  const cart = snapshot();
  const items = cart.items.flatMap((i) => {
    if (itemKey(i) !== key) return [i];
    const qty = i.qty + delta;
    return qty < 1 ? [] : [{ ...i, qty: Math.min(MAX_QTY, qty) }];
  });
  write({ ...cart, items });
}

export function setCustomer(patch: Partial<Customer>) {
  const cart = snapshot();
  const customer = { ...cart.customer, ...patch };
  for (const key of ["name", "address", "note"] as const) customer[key] = customer[key].slice(0, TEXT_MAX);
  customer.phone = customer.phone.slice(0, PHONE_MAX);
  write({ ...cart, customer });
}

/** Esvazia os móveis; nome e endereço ficam para o próximo pedido. */
export const clearCart = () => write({ ...snapshot(), items: [] });
