"use client";

/**
 * Sacola do Cardápio 50: sem página de produto, sem adicionais.
 * Cada linha é um item com as escolhas obrigatórias (sabor) feitas na própria lista.
 * Guardada no navegador; separada da sacola do cardápio completo.
 */
import { useSyncExternalStore } from "react";
import { STORE, getItem, money, whatsappUrl } from "./menu50";

export const MAX_QTY = 20;
export const MAX_LINES = 30;
export const NOTE_MAX = 240;
export const ADDRESS_MAX = 160;

export type Line50 = { slug: string; choices: string[]; qty: number };
export type Mode = "entrega" | "retirada";

const KEY = "cardapio-50-sacola-v1";
const EMPTY: Line50[] = [];

export const lineKey = (line: Pick<Line50, "slug" | "choices">) => `${line.slug}|${line.choices.join(",")}`;

function valid(raw: unknown): Line50 | null {
  if (!raw || typeof raw !== "object") return null;
  const line = raw as Partial<Line50>;
  const item = typeof line.slug === "string" ? getItem(line.slug) : undefined;
  if (!item) return null;
  const qty = Number(line.qty);
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
  const groups = item.choices ?? [];
  const choices = Array.isArray(line.choices) ? line.choices : [];
  if (choices.length !== groups.length || !groups.every((group, i) => group.options.includes(choices[i]))) return null;
  return { slug: item.slug, choices, qty };
}

let cache: Line50[] | null = null;
const listeners = new Set<() => void>();

function read(): Line50[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(data) ? data.map(valid).filter((line): line is Line50 => line !== null).slice(0, MAX_LINES) : EMPTY;
  } catch {
    return EMPTY;
  }
}

const snapshot = () => (cache ??= read());

function write(next: Line50[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Navegação privada: a sacola segue na memória enquanto a página estiver aberta.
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

export const useCart50 = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

/** Devolve `false` quando a sacola já está no limite de itens diferentes. */
export function addLine(slug: string, choices: string[]) {
  const lines = snapshot();
  const key = lineKey({ slug, choices });
  const existing = lines.find((line) => lineKey(line) === key);
  if (!existing && lines.length >= MAX_LINES) return false;
  write(
    existing
      ? lines.map((line) => (line === existing ? { ...line, qty: Math.min(MAX_QTY, line.qty + 1) } : line))
      : [...lines, { slug, choices, qty: 1 }],
  );
  return true;
}

export function setQty(key: string, qty: number) {
  write(snapshot().flatMap((line) => (lineKey(line) !== key ? [line] : qty < 1 ? [] : [{ ...line, qty: Math.min(MAX_QTY, qty) }])));
}

export const clearCart = () => write([]);

export function lineInfo(line: Line50) {
  const item = getItem(line.slug)!;
  const choices = (item.choices ?? []).map((group, i) => `${group.label}: ${line.choices[i]}`);
  return { item, choices, total: item.price * line.qty };
}

export const countItems = (lines: Line50[]) => lines.reduce((sum, line) => sum + line.qty, 0);
export const subtotal = (lines: Line50[]) => lines.reduce((sum, line) => sum + lineInfo(line).total, 0);
/** Taxa cobrada no total. Com `STORE.deliveryFee` nulo, a entrega é combinada pelo WhatsApp e não soma aqui. */
export const fee = (mode: Mode) => (mode === "entrega" ? (STORE.deliveryFee ?? 0) : 0);

/** Uma linha, sem quebras nem asteriscos: ninguém forja linhas ou negrito na mensagem do WhatsApp. */
const clean = (text: string, max: number) => text.replace(/\*/g, "").replace(/\s+/g, " ").trim().slice(0, max);

export function orderUrl(lines: Line50[], mode: Mode, address: string, note: string) {
  const sum = subtotal(lines);
  const delivery = fee(mode);
  const items = lines.flatMap((line) => {
    const { item, choices, total } = lineInfo(line);
    return [`${line.qty}x ${item.name}: ${money(total)}`, ...choices.map((choice) => `   ${choice}`)];
  });
  const where = clean(address, ADDRESS_MAX);
  const obs = clean(note, NOTE_MAX);
  const message = [
    `*Pedido pelo cardápio* (${STORE.name})`,
    "",
    ...items,
    "",
    `Subtotal: ${money(sum)}`,
    ...(delivery ? [`Taxa de entrega: ${money(delivery)}`] : []),
    ...(mode === "entrega" && STORE.deliveryFee === null ? ["Taxa de entrega: a combinar"] : []),
    `*Total: ${money(sum + delivery)}*`,
    "",
    mode === "entrega" ? "*Entrega*" : "*Retirada no balcão*",
    ...(mode === "entrega" && where ? [`Endereço: ${where}`] : []),
    ...(obs ? [`Observações: ${obs}`] : []),
  ].join("\n");
  return whatsappUrl(message);
}
