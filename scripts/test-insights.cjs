/* eslint-disable @typescript-eslint/no-require-imports */
// Leituras do NexuSync Insights (mês a mês, dia da semana, horário, canais, parados e combinações), sem navegador.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const cache = {};
function load(file) {
  if (cache[file]) return cache[file];
  const mod = { exports: {} };
  cache[file] = mod.exports;
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const local = (spec) => load(path.join(path.dirname(file), `${spec.replace(/^\.\//, '')}.ts`));
  vm.runInNewContext(code, { exports: mod.exports, module: mod, require: local, Intl, Date, Math, Number, String, Object, Array, Set, Map });
  return (cache[file] = mod.exports);
}
const { monthly, monthToDate, weekdays, hours, channels, stalled, pairs } = load('src/components/gestao/insights.ts');

const H = 60 * 60 * 1000;
const DAY = 24 * H;
// 15/11/2026, 15h em Brasília (18h UTC). É um domingo.
const now = Date.UTC(2026, 10, 15, 18);
const order = (at, total, keys, extra = {}) => ({ at, total, state: 'concluido', channel: 'Entrega', items: keys.map((k) => ({ key: k, name: k.toUpperCase(), qty: 1, total: total / keys.length })), ...extra });
const orders = [
  order(now - 1 * H, 3000, ['x', 'refri']),                       // nov, dom, 14h
  order(now - 2 * DAY, 2000, ['x', 'refri'], { channel: 'Retirada' }), // nov, sex
  order(now - 9 * DAY, 1000, ['batata']),                          // nov, sex
  order(now - 31 * DAY, 4000, ['x']),                              // 15/out → dentro do "mesmo período" de outubro
  order(Date.UTC(2026, 9, 20, 18), 9000, ['x']),                   // 20/out → fora do mesmo período
  order(now - 3 * H, 99999, ['caro'], { state: 'cancelado' }),     // cancelado nunca conta
];

const months = monthly(orders, now);
assert.equal(months.length, 6);
assert.equal(months[5].label, 'nov/26');
assert.equal(months[5].partial, true, 'Mês atual marcado como parcial');
assert.equal(months[5].revenue, 6000, 'Cancelado fora do mês');
assert.equal(months[4].revenue, 13000);
assert.equal(months[5].avgTicket, 2000);

const mtd = monthToDate(orders, now);
assert.equal(mtd.revenue, 6000);
assert.equal(mtd.previousRevenue, 4000, 'Compara só até o mesmo dia do mês anterior');
assert.equal(mtd.revenueChange, 0.5);
assert.equal(mtd.day, 15);

const week = weekdays(orders, now, 30);
assert.equal(week.best.label, 'Ter', '20/out (terça, R$ 90) está dentro dos 30 dias');
assert.equal(weekdays(orders, now, 7).best.label, 'Dom', 'Em 7 dias, domingo (R$ 30) passa a sexta (R$ 20)');
const peak = hours(orders, now, 30).peak;
assert.equal(peak, 15, 'Três pedidos às 15h de Brasília (18h UTC)');

const byChannel = channels(orders, now, 30);
assert.deepEqual(Array.from(byChannel, (c) => c.channel), ['Entrega', 'Retirada']);
assert.equal(byChannel[1].avgTicket, 2000);

const products = ['x', 'refri', 'batata', 'parado', 'caro'].map((key) => ({ key, name: key }));
const still = stalled(orders, products, now, 7, [{ key: 'parado', qty: 12, min: 0, updatedAt: 0 }]);
assert.deepEqual(Array.from(still, (p) => p.key), ['parado', 'caro', 'batata'], 'Com estoque primeiro, depois o que nunca vendeu; cancelado não conta como venda');
assert.equal(still[0].stock, 12);
assert.equal(still[0].lastSale, null);

const together = pairs(orders, now, 30);
assert.equal(together.length, 1);
assert.equal(together[0].count, 2);
assert.deepEqual([together[0].a, together[0].b].sort(), ['REFRI', 'X']);

assert.equal(monthly([], now)[5].revenue, 0);
assert.equal(weekdays([], now, 30).best, null);
assert.equal(hours([], now, 30).peak, null);

console.log('Passed: mês a mês, mês até hoje comparável, dia mais forte, pico em Brasília, canais, produtos parados e combinações.');
