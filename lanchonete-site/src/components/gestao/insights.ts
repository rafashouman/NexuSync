/**
 * NexuSync Insights: leituras do negócio a partir dos pedidos registrados.
 * Regra: nada de previsão nem meta inventada. Todo número sai de pedido não cancelado.
 */
import { GESTAO_TIME_ZONE, type ResultOrder, type StockLevel } from "./model";

const DAY_MS = 24 * 60 * 60 * 1000;
const parts = (time: number) => {
  const map = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: GESTAO_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short", hour: "2-digit", hour12: false,
  }).formatToParts(new Date(time)).map((part) => [part.type, part.value]));
  return { year: Number(map.year), month: Number(map.month), day: Number(map.day), weekday: map.weekday as string, hour: Number(map.hour) % 24 };
};
const valid = (orders: readonly ResultOrder[]) => orders.filter((order) => order.state !== "cancelado");
const change = (now: number, before: number) => (before > 0 ? (now - before) / before : null);
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export type MonthRow = { key: string; label: string; revenue: number; count: number; avgTicket: number; partial: boolean };

/** Últimos `months` meses do calendário de Brasília; o atual vem marcado como parcial. */
export function monthly(orders: readonly ResultOrder[], now: number, months = 6): MonthRow[] {
  const today = parts(now);
  const rows: MonthRow[] = [];
  for (let back = months - 1; back >= 0; back--) {
    const index = today.year * 12 + (today.month - 1) - back;
    const year = Math.floor(index / 12);
    const month = (index % 12) + 1;
    rows.push({ key: `${year}-${month}`, label: `${MONTHS[month - 1]}/${String(year).slice(2)}`, revenue: 0, count: 0, avgTicket: 0, partial: back === 0 });
  }
  const byKey = new Map(rows.map((row) => [row.key, row]));
  for (const order of valid(orders)) {
    const p = parts(order.at);
    const row = byKey.get(`${p.year}-${p.month}`);
    if (!row || order.at > now) continue;
    row.revenue += order.total;
    row.count += 1;
  }
  rows.forEach((row) => { row.avgTicket = row.count ? Math.round(row.revenue / row.count) : 0; });
  return rows;
}

/** Mês até hoje contra o mesmo trecho do mês anterior (dia 1 até o mesmo dia), para comparar o que é comparável. */
export function monthToDate(orders: readonly ResultOrder[], now: number) {
  const today = parts(now);
  const prevIndex = today.year * 12 + (today.month - 1) - 1;
  const prev = { year: Math.floor(prevIndex / 12), month: (prevIndex % 12) + 1 };
  let current = 0, currentCount = 0, before = 0, beforeCount = 0;
  for (const order of valid(orders)) {
    if (order.at > now) continue;
    const p = parts(order.at);
    if (p.year === today.year && p.month === today.month) { current += order.total; currentCount += 1; }
    else if (p.year === prev.year && p.month === prev.month && p.day <= today.day) { before += order.total; beforeCount += 1; }
  }
  return {
    revenue: current, count: currentCount, avgTicket: currentCount ? Math.round(current / currentCount) : 0,
    previousRevenue: before, revenueChange: change(current, before), countChange: change(currentCount, beforeCount), day: today.day,
  };
}

const WEEKDAYS = [["Mon", "Seg"], ["Tue", "Ter"], ["Wed", "Qua"], ["Thu", "Qui"], ["Fri", "Sex"], ["Sat", "Sáb"], ["Sun", "Dom"]] as const;
const inWindow = (orders: readonly ResultOrder[], now: number, days: number) => valid(orders).filter((order) => order.at > now - days * DAY_MS && order.at <= now);

/** Pedidos e faturamento por dia da semana, na média por semana do período. */
export function weekdays(orders: readonly ResultOrder[], now: number, days: number) {
  const weeks = days / 7;
  const rows = WEEKDAYS.map(([en, label]) => ({ id: en, label, count: 0, revenue: 0, avgCount: 0, avgRevenue: 0 }));
  for (const order of inWindow(orders, now, days)) {
    const row = rows.find((item) => item.id === parts(order.at).weekday);
    if (!row) continue;
    row.count += 1;
    row.revenue += order.total;
  }
  rows.forEach((row) => { row.avgCount = row.count / weeks; row.avgRevenue = Math.round(row.revenue / weeks); });
  const best = rows.reduce((a, b) => (b.revenue > a.revenue ? b : a), rows[0]);
  return { rows, best: best.revenue > 0 ? best : null };
}

export function hours(orders: readonly ResultOrder[], now: number, days: number) {
  const byHour = Array.from({ length: 24 }, () => 0);
  inWindow(orders, now, days).forEach((order) => { byHour[parts(order.at).hour] += 1; });
  const peak = Math.max(...byHour);
  return { byHour, peak: peak > 0 ? byHour.indexOf(peak) : null };
}

/** Ticket e participação por canal (entrega, retirada, mesa…). */
export function channels(orders: readonly ResultOrder[], now: number, days: number) {
  const list = inWindow(orders, now, days);
  const map = new Map<string, { channel: string; count: number; revenue: number }>();
  for (const order of list) {
    const channel = order.channel ?? "Sem canal";
    const row = map.get(channel) ?? { channel, count: 0, revenue: 0 };
    row.count += 1;
    row.revenue += order.total;
    map.set(channel, row);
  }
  return [...map.values()]
    .map((row) => ({ ...row, avgTicket: Math.round(row.revenue / row.count), share: list.length ? row.count / list.length : 0 }))
    .sort((a, b) => b.revenue - a.revenue);
}

/** Produtos ativos sem nenhuma venda em `days` dias. Com estoque, mostra quanto está parado na prateleira. */
export function stalled(orders: readonly ResultOrder[], products: readonly { key: string; name: string }[], now: number, days: number, stock?: readonly StockLevel[]) {
  const sold = new Set(inWindow(orders, now, days).flatMap((order) => order.items.map((item) => item.key)));
  const lastSale = new Map<string, number>();
  for (const order of valid(orders)) for (const item of order.items) lastSale.set(item.key, Math.max(lastSale.get(item.key) ?? 0, order.at));
  const qty = new Map((stock ?? []).map((level) => [level.key, level.qty]));
  return products
    .filter((product) => !sold.has(product.key))
    .map((product) => ({ ...product, lastSale: lastSale.get(product.key) ?? null, stock: qty.get(product.key) ?? null }))
    .sort((a, b) => (b.stock ?? -1) - (a.stock ?? -1) || (a.lastSale ?? 0) - (b.lastSale ?? 0));
}

/** Itens que mais aparecem juntos no mesmo pedido (pelo menos duas vezes). */
export function pairs(orders: readonly ResultOrder[], now: number, days: number, top = 6) {
  const names = new Map<string, string>();
  const counts = new Map<string, number>();
  for (const order of inWindow(orders, now, days)) {
    const keys = [...new Set(order.items.map((item) => { names.set(item.key, item.name); return item.key; }))].sort();
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      const id = `${keys[i]}|${keys[j]}`;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return [...counts]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, top)
    .map(([id, count]) => { const [a, b] = id.split("|"); return { a: names.get(a) ?? a, b: names.get(b) ?? b, count }; });
}
