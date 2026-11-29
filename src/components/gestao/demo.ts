"use client";

import { MOVES_SHOWN, validMin, validMove, type ResultOrder, type StockAdapter, type StockProduct, type StockSnapshot } from "./model";

/**
 * Modo demonstração dos módulos de gestão, para lojas de exemplo sem banco de dados.
 * Estoque fica só no navegador de quem testa; pedidos são fictícios, gerados de forma determinística.
 * A página sempre avisa que os dados são de demonstração.
 */
export type DemoProduct = StockProduct & { price: number };

const DAY_MS = 24 * 60 * 60 * 1000;

function prng(seedText: string) {
  let seed = [...seedText].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 120 dias de pedidos fictícios, iguais para qualquer visitante no mesmo dia. */
export function demoOrders(store: string, products: readonly DemoProduct[], now = Date.now()): ResultOrder[] {
  const today = Math.floor(now / DAY_MS) * DAY_MS;
  const random = prng(`${store}:orders`);
  // Alguns produtos nunca vendem: é o que a leitura de "produtos parados" precisa mostrar.
  const weights = products.map(() => (random() < 0.12 ? 0 : 0.3 + random()));
  const pickProduct = () => {
    let r = random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < products.length; i++) { r -= weights[i]; if (r <= 0) return products[i]; }
    return products[products.length - 1];
  };
  const orders: ResultOrder[] = [];
  for (let day = 120; day >= 0; day--) {
    const base = today - day * DAY_MS;
    const weekday = new Date(base).getUTCDay();
    const growth = 1 + (120 - day) / 160;
    const count = Math.round((1 + random() * 4) * growth * (weekday === 5 || weekday === 6 ? 1.5 : 1));
    for (let n = 0; n < count; n++) {
      // Horário de Brasília (UTC−3) entre 9h e 22h, com mais pedidos no fim da tarde.
      const hour = 9 + Math.floor(Math.min(13, Math.abs(random() + random() - 1) * 13 + random() * 4));
      const at = base + (hour + 3) * 60 * 60 * 1000 + Math.floor(random() * 60) * 60 * 1000;
      if (at > now) continue;
      const lines = 1 + Math.floor(random() * 3);
      const items = Array.from({ length: lines }, () => {
        const product = pickProduct();
        const qty = 1 + Math.floor(random() * 2);
        return { key: product.key, name: product.name, qty, total: product.price * qty };
      });
      const roll = random();
      const recent = now - at < 2 * DAY_MS;
      orders.push({
        at,
        total: items.reduce((sum, item) => sum + item.total, 0),
        state: roll < 0.07 ? "cancelado" : recent && roll < 0.45 ? "aberto" : "concluido",
        channel: random() < 0.62 ? "Entrega" : "Retirada",
        items,
      });
    }
  }
  return orders;
}

const storageKey = (store: string) => `nexusync:gestao:${store}:v1`;

function readLocal(store: string, products: readonly DemoProduct[]): StockSnapshot {
  try {
    const raw = window.localStorage.getItem(storageKey(store));
    const parsed = raw ? (JSON.parse(raw) as StockSnapshot) : null;
    if (parsed && Array.isArray(parsed.levels) && Array.isArray(parsed.moves)) return parsed;
  } catch { /* sem armazenamento: começa do saldo inicial */ }
  const random = prng(`${store}:stock`);
  const at = Date.now();
  return {
    levels: products.map((product) => {
      const min = 3 + Math.floor(random() * 5);
      const roll = random();
      return { key: product.key, qty: roll < 0.12 ? 0 : roll < 0.3 ? Math.floor(random() * min) + 1 : min + Math.floor(random() * 30), min, updatedAt: at };
    }),
    moves: [],
  };
}

function writeLocal(store: string, snapshot: StockSnapshot) {
  try { window.localStorage.setItem(storageKey(store), JSON.stringify(snapshot)); } catch { /* demonstração continua só na memória */ }
}

export function demoStockAdapter(store: string, products: readonly DemoProduct[]): StockAdapter {
  let memory: StockSnapshot | null = null;
  const current = () => (memory ??= readLocal(store, products));
  const keys = new Set(products.map((product) => product.key));
  return {
    async load() {
      memory = null;
      return current();
    },
    async move(key, delta, reason) {
      const move = validMove(key, delta, reason);
      if (!move || !keys.has(move.key)) return "erro";
      const snapshot = current();
      const level = snapshot.levels.find((item) => item.key === move.key);
      if (move.delta < 0 && (!level || level.qty < -move.delta)) return "insuficiente";
      const at = Date.now();
      if (level) { level.qty += move.delta; level.updatedAt = at; } else snapshot.levels.push({ key: move.key, qty: move.delta, min: 0, updatedAt: at });
      snapshot.moves = [{ key: move.key, delta: move.delta, reason: move.reason, at }, ...snapshot.moves].slice(0, MOVES_SHOWN);
      writeLocal(store, snapshot);
      return "ok";
    },
    async setMin(key, min) {
      const valid = validMin(key, min);
      const snapshot = current();
      const level = valid && snapshot.levels.find((item) => item.key === valid.key);
      if (!valid || !level) return "erro";
      level.min = valid.min;
      writeLocal(store, snapshot);
      return "ok";
    },
  };
}

export function resetDemoStock(store: string) {
  try { window.localStorage.removeItem(storageKey(store)); } catch { /* nada a limpar */ }
}
