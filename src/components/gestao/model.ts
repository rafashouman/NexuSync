/**
 * Módulos de gestão da Plataforma NexuSync: estoque e resultados.
 * Este arquivo não depende de navegador nem de servidor: os painéis (ferragem, lancheria, lojas) e o servidor usam as mesmas regras.
 */

export const GESTAO_TIME_ZONE = "America/Sao_Paulo";

// ---------- estoque ----------

/** Um item que pode ter estoque controlado. `key` é o identificador estável (SKU ou slug). */
export type StockProduct = { key: string; name: string; group: string };
export type StockLevel = { key: string; qty: number; min: number; updatedAt: number };
export type StockMove = { key: string; delta: number; reason: string; at: number };
export type StockSnapshot = { levels: StockLevel[]; moves: StockMove[] };
/** `insuficiente`: a saída deixaria o saldo negativo. */
export type StockResult = "ok" | "expirou" | "insuficiente" | "erro";

/** Onde o estoque mora: banco (painéis com login) ou navegador (demonstrações). */
export type StockAdapter = {
  /** `null` quando a sessão acabou. */
  load(): Promise<StockSnapshot | null>;
  move(key: string, delta: number, reason: string): Promise<StockResult>;
  setMin(key: string, min: number): Promise<StockResult>;
};

export const MAX_MOVE = 99_999;
export const MAX_MIN = 99_999;
export const REASON_MAX = 80;
export const MOVES_SHOWN = 40;

export const STOCK_REASONS = {
  entrada: ["Compra de fornecedor", "Produção do dia", "Devolução de cliente", "Ajuste de contagem"],
  saida: ["Venda no balcão", "Perda ou avaria", "Uso interno", "Ajuste de contagem"],
} as const;

export type StockState = "sem-controle" | "zerado" | "baixo" | "ok";

export function stockState(level: StockLevel | undefined): StockState {
  if (!level) return "sem-controle";
  if (level.qty <= 0) return "zerado";
  if (level.min > 0 && level.qty <= level.min) return "baixo";
  return "ok";
}

export const stockStateLabel: Record<StockState, string> = {
  "sem-controle": "Sem controle",
  zerado: "Zerado",
  baixo: "Abaixo do mínimo",
  ok: "Em dia",
};

/** Valida uma movimentação antes de gravar, no navegador e no servidor. */
export function validMove(key: unknown, delta: unknown, reason: unknown): { key: string; delta: number; reason: string } | null {
  if (typeof key !== "string" || !/^[\w.-]{1,80}$/.test(key)) return null;
  const amount = Number(delta);
  if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > MAX_MOVE) return null;
  const text = typeof reason === "string" ? reason.replace(/\s+/g, " ").trim().slice(0, REASON_MAX) : "";
  return { key, delta: amount, reason: text || (amount > 0 ? "Entrada" : "Saída") };
}

export function validMin(key: unknown, min: unknown): { key: string; min: number } | null {
  if (typeof key !== "string" || !/^[\w.-]{1,80}$/.test(key)) return null;
  const value = Number(min);
  if (!Number.isInteger(value) || value < 0 || value > MAX_MIN) return null;
  return { key, min: value };
}

// ---------- resultados ----------

/** Pedido reduzido ao que os resultados precisam. Valores em centavos. */
export type ResultOrder = {
  at: number;
  total: number;
  state: "concluido" | "aberto" | "cancelado";
  /** Entrega, retirada, mesa…: usado pelos Insights para comparar canais. */
  channel?: string;
  items: { key: string; name: string; qty: number; total: number }[];
};

export const PERIODS = [
  { days: 7, label: "7 dias" },
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
] as const;
export type PeriodDays = (typeof PERIODS)[number]["days"];

const DAY_MS = 24 * 60 * 60 * 1000;
const dayKey = (time: number) => new Date(time).toLocaleDateString("en-CA", { timeZone: GESTAO_TIME_ZONE });
const hourOf = (time: number) =>
  Number(new Date(time).toLocaleString("en-US", { timeZone: GESTAO_TIME_ZONE, hour: "2-digit", hour12: false })) % 24;

export type Summary = {
  received: number;
  concluded: number;
  cancelled: number;
  open: number;
  /** Soma dos pedidos não cancelados. */
  revenue: number;
  avgTicket: number;
  /** Variação em relação ao período anterior do mesmo tamanho; `null` quando não há base para comparar. */
  revenueChange: number | null;
  receivedChange: number | null;
  /** Barras do gráfico: dias (7 e 30) ou semanas (90). */
  buckets: { label: string; revenue: number; count: number }[];
  topItems: { key: string; name: string; qty: number; total: number }[];
  byHour: number[];
  peakHour: number | null;
};

const change = (now: number, before: number) => (before > 0 ? (now - before) / before : null);

export function summarize(orders: readonly ResultOrder[], days: PeriodDays, now = Date.now()): Summary {
  const start = now - days * DAY_MS;
  const inPeriod = orders.filter((order) => order.at > start && order.at <= now);
  const previous = orders.filter((order) => order.at > start - days * DAY_MS && order.at <= start && order.state !== "cancelado");
  const valid = inPeriod.filter((order) => order.state !== "cancelado");
  const revenue = valid.reduce((sum, order) => sum + order.total, 0);

  const step = days === 90 ? 7 : 1;
  const count = Math.ceil(days / step);
  const buckets = Array.from({ length: count }, (_, i) => {
    const from = now - (count - i) * step * DAY_MS;
    const label = step === 1
      ? new Date(from + DAY_MS).toLocaleDateString("pt-BR", { timeZone: GESTAO_TIME_ZONE, day: "2-digit", month: "2-digit" })
      : `sem. ${new Date(from + DAY_MS).toLocaleDateString("pt-BR", { timeZone: GESTAO_TIME_ZONE, day: "2-digit", month: "2-digit" })}`;
    return { from, to: from + step * DAY_MS, label, revenue: 0, count: 0 };
  });
  // Agrupa por dia do calendário de Brasília para os rótulos baterem com o dia da loja.
  if (step === 1) {
    const index = new Map(buckets.map((bucket, i) => [dayKey(bucket.to - 1), i]));
    for (const order of valid) {
      const i = index.get(dayKey(order.at));
      if (i === undefined) continue;
      buckets[i].revenue += order.total;
      buckets[i].count += 1;
    }
  } else {
    for (const order of valid) {
      const bucket = buckets.find((b) => order.at > b.from && order.at <= b.to);
      if (!bucket) continue;
      bucket.revenue += order.total;
      bucket.count += 1;
    }
  }

  const items = new Map<string, { key: string; name: string; qty: number; total: number }>();
  for (const order of valid) {
    for (const item of order.items) {
      const current = items.get(item.key) ?? { key: item.key, name: item.name, qty: 0, total: 0 };
      current.qty += item.qty;
      current.total += item.total;
      items.set(item.key, current);
    }
  }

  const byHour = Array.from({ length: 24 }, () => 0);
  valid.forEach((order) => { byHour[hourOf(order.at)] += 1; });
  const peak = Math.max(...byHour);

  return {
    received: valid.length,
    concluded: inPeriod.filter((order) => order.state === "concluido").length,
    cancelled: inPeriod.filter((order) => order.state === "cancelado").length,
    open: inPeriod.filter((order) => order.state === "aberto").length,
    revenue,
    avgTicket: valid.length ? Math.round(revenue / valid.length) : 0,
    revenueChange: change(revenue, previous.reduce((sum, order) => sum + order.total, 0)),
    receivedChange: change(valid.length, previous.length),
    buckets: buckets.map(({ label, revenue: value, count: n }) => ({ label, revenue: value, count: n })),
    topItems: [...items.values()].sort((a, b) => b.qty - a.qty || b.total - a.total).slice(0, 6),
    byHour,
    peakHour: peak > 0 ? byHour.indexOf(peak) : null,
  };
}

export const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
