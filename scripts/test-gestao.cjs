/* eslint-disable @typescript-eslint/no-require-imports */
// Regras dos módulos de gestão (estoque e resultados), sem banco nem navegador.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const mod = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/components/gestao/model.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports: mod, Intl, Date, Math, Number, Map, Array });
const { summarize, stockState, validMove, validMin } = mod;

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 10, 29, 18); // 15h em Brasília
const item = (key, qty, total) => ({ key, name: key, qty, total });
const orders = [
  { at: now - 1 * DAY, total: 1000, state: 'concluido', items: [item('a', 2, 1000)] },
  { at: now - 2 * DAY, total: 3000, state: 'aberto', items: [item('b', 1, 3000)] },
  { at: now - 3 * DAY, total: 9999, state: 'cancelado', items: [item('c', 9, 9999)] },
  { at: now - 10 * DAY, total: 2000, state: 'concluido', items: [item('a', 1, 2000)] }, // período anterior (7 dias)
];

const week = summarize(orders, 7, now);
assert.equal(week.received, 2, 'Cancelados não contam como pedido recebido');
assert.equal(week.revenue, 4000, 'Faturamento ignora cancelados');
assert.equal(week.avgTicket, 2000);
assert.equal(week.cancelled, 1);
assert.equal(week.concluded, 1);
assert.equal(week.open, 1);
assert.equal(week.revenueChange, 1, 'Compara com os 7 dias anteriores (4000 vs 2000)');
assert.equal(week.buckets.length, 7);
assert.equal(week.buckets.reduce((sum, b) => sum + b.revenue, 0), 4000, 'Todo pedido válido cai em algum dia');
assert.deepEqual(Array.from(week.topItems, (i) => i.key), ['a', 'b'], 'Cancelados ficam fora do ranking');
assert.equal(week.byHour.reduce((a, b) => a + b, 0), 2);
assert.equal(week.peakHour, 15, 'Hora no fuso de Brasília');

const quarter = summarize(orders, 90, now);
assert.equal(quarter.buckets.length, 13, '90 dias em semanas');
assert.equal(quarter.revenueChange, null, 'Sem base anterior, sem variação');
assert.equal(summarize([], 30, now).avgTicket, 0);

assert.equal(stockState(undefined), 'sem-controle');
assert.equal(stockState({ key: 'a', qty: 0, min: 2, updatedAt: 0 }), 'zerado');
assert.equal(stockState({ key: 'a', qty: 2, min: 2, updatedAt: 0 }), 'baixo');
assert.equal(stockState({ key: 'a', qty: 3, min: 2, updatedAt: 0 }), 'ok');
assert.equal(stockState({ key: 'a', qty: 3, min: 0, updatedAt: 0 }), 'ok', 'Mínimo zero nunca alerta');

assert.equal(validMove('FM-1001', 0, ''), null, 'Movimento zero é inválido');
assert.equal(validMove('FM-1001', 1.5, ''), null, 'Só inteiros');
assert.equal(validMove('../x', 1, ''), null, 'Chave com caractere estranho');
assert.equal(validMove('FM-1001', 100000, ''), null, 'Acima do limite');
assert.deepEqual({ ...validMove('FM-1001', -3, '  Perda   ou avaria ') }, { key: 'FM-1001', delta: -3, reason: 'Perda ou avaria' });
assert.equal(validMove('FM-1001', 2, '').reason, 'Entrada');
assert.equal(validMin('a', -1), null);
assert.deepEqual({ ...validMin('a', 5) }, { key: 'a', min: 5 });

console.log('Passed: resultados por período, comparação, ranking, horário de Brasília, situação do estoque e validação de movimentos.');
