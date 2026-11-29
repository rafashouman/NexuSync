/* eslint-disable @typescript-eslint/no-require-imports */
// Motor de agenda (Luzinete e Chronos), sem banco nem navegador.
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
  const local = (spec) => load(spec.startsWith('@/') ? path.join('src', `${spec.slice(2)}.ts`) : path.join(path.dirname(file), `${spec.replace(/^\.\//, '')}.ts`));
  vm.runInNewContext(code, { exports: mod.exports, module: mod, require: local, Intl, Date, Math, Number, String, Object, Array, Set, Map, RegExp });
  return (cache[file] = mod.exports);
}
const { availabilityFor, freeResources } = load('src/components/agenda/engine.ts');
const { SALON_AGENDA } = load('src/components/agenda/salon-demo.ts');
const luz = load('src/components/luzinete/agenda.ts');
const copy = (value) => JSON.parse(JSON.stringify(value));

// Domingo, 29/11/2026, 09h em Brasília.
const now = new Date(Date.UTC(2026, 10, 29, 12));

// ---------- Luzinete (um atendimento por vez, 60 min + 15 de intervalo, presencial e online) ----------
const free = luz.availability(now, []);
assert.equal(free.firstDay, '2026-11-29');
assert.deepEqual(copy(free.slots['2026-12-01']), {
  presencial: ['09:00', '10:15', '14:00', '15:15', '16:30'],
  online: ['09:00', '10:15', '14:00', '15:15', '16:30', '19:00'],
}, 'Terça: manhã, tarde e 19h só online');
assert.equal(free.slots['2026-11-29'], undefined, 'Domingo sem atendimento');
assert.equal(free.slots['2026-12-25'], undefined, 'Natal bloqueado');
const busy = luz.availability(now, [{ date: '2026-12-01', time: '10:15' }]);
assert.ok(!busy.slots['2026-12-01'].presencial.includes('10:15') && !busy.slots['2026-12-01'].online.includes('10:15'), 'Reserva ocupa as duas modalidades');
assert.ok(busy.slots['2026-12-01'].presencial.includes('09:00'), '09:00 termina 10:00 + 15 min: ainda cabe');
const soon = luz.availability(new Date(Date.UTC(2026, 11, 1, 2)), []); // 30/11, 23h: antecedência de 12 h
assert.ok(!soon.slots['2026-12-01'].presencial.includes('09:00') && soon.slots['2026-12-01'].presencial.includes('14:00'), 'Antecedência mínima');

// ---------- Chronos (durações por serviço, dois profissionais, passo de 15 min) ----------
const tuesday = '2026-12-01';
const corte = availabilityFor(SALON_AGENDA, now, [], 45).slots[tuesday].salao;
assert.equal(corte[0], '09:00');
assert.ok(corte.includes('11:15') && !corte.includes('11:30'), 'Corte de 45 min precisa caber antes das 12h');
const combo = availabilityFor(SALON_AGENDA, now, [], 75).slots[tuesday].salao;
assert.ok(combo.includes('10:45') && !combo.includes('11:00'), 'Corte e barba (75 min) termina até 12h');

// Os dois ocupados às 10h: o horário some; um livre: continua.
const both = [{ date: tuesday, time: '10:00', durationMin: 45, resource: 'ana' }, { date: tuesday, time: '10:00', durationMin: 45, resource: 'bruno' }];
assert.ok(!availabilityFor(SALON_AGENDA, now, both, 30).slots[tuesday].salao.includes('10:00'));
assert.ok(availabilityFor(SALON_AGENDA, now, both.slice(0, 1), 30).slots[tuesday].salao.includes('10:00'));
assert.deepEqual(Array.from(freeResources(SALON_AGENDA, tuesday, '10:00', 'salao', both.slice(0, 1), 30)), ['bruno']);
// Intervalo de 10 min: depois de um corte das 10h (até 10h45), o próximo começa às 11h, não às 10h45.
assert.deepEqual(Array.from(freeResources(SALON_AGENDA, tuesday, '10:45', 'salao', both, 30)), []);
assert.deepEqual(Array.from(freeResources(SALON_AGENDA, tuesday, '11:00', 'salao', both, 30)), ['ana', 'bruno']);
// Atendimento comprido de outra pessoa bloqueia o começo de um curto (sobreposição nos dois sentidos).
assert.deepEqual(Array.from(freeResources(SALON_AGENDA, tuesday, '09:30', 'salao', [{ date: tuesday, time: '09:00', durationMin: 75, resource: 'ana' }], 30)), ['bruno']);
// Sábado: só o Bruno atende.
assert.deepEqual(Array.from(freeResources(SALON_AGENDA, '2026-12-05', '09:00', 'salao', [], 45)), ['bruno']);
const onlyAna = { ...SALON_AGENDA, resources: SALON_AGENDA.resources.filter((r) => r.id === 'ana') };
assert.equal(availabilityFor(onlyAna, now, [], 45).slots['2026-12-05'], undefined, 'Com a Ana, sábado não aparece');
// Bloqueio de um profissional não fecha o salão.
const anaOff = { ...SALON_AGENDA, blocks: [...SALON_AGENDA.blocks, { date: tuesday, reason: 'Folga', resource: 'ana' }] };
assert.deepEqual(Array.from(freeResources(anaOff, tuesday, '09:00', 'salao', [], 45)), ['bruno']);

console.log('Passed: grade da Luzinete, modalidades, bloqueios, antecedência, durações por serviço, intervalo, dois profissionais e folga individual.');
