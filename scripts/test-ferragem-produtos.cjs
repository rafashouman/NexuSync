/* eslint-disable @typescript-eslint/no-require-imports */
// Regras do cadastro de produtos da Total Lar (catálogo do dono), sem banco nem navegador.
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
  vm.runInNewContext(code, { exports: mod.exports, module: mod, require: local, Intl, Math, Number, String, Object, Array, Set, Map, RegExp });
  return (cache[file] = mod.exports);
}
const { fromInput, parseMoney, slugify, toInput, moneyInput } = load('src/components/ferragem/product-form.ts');
const { PRODUCTS } = load('src/components/ferragem/catalog-data.ts');

assert.equal(parseMoney('12,90'), 1290);
assert.equal(parseMoney('1.234,56'), 123456);
assert.equal(parseMoney('R$ 44,9'), 4490);
assert.equal(parseMoney('44.90'), 4490);
assert.equal(parseMoney(''), null);
assert.equal(parseMoney('abc'), 'erro');
assert.equal(parseMoney('0'), 'erro', 'Preço zero não vale');
assert.equal(moneyInput(4490), '44,90');
assert.equal(slugify('Martelo de unha 27 mm "pro"'), 'martelo-de-unha-27-mm-pro');
assert.equal(slugify('Tesoura de poda 8"'), 'tesoura-de-poda-8');

// Todo produto do código passa pelo formulário sem perder nada: a carga inicial é válida.
for (const product of PRODUCTS) {
  const { product: back, errors } = fromInput(toInput(product));
  assert.deepEqual({ ...errors }, {}, `${product.slug}: ${JSON.stringify(errors)}`);
  const plain = (value) => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(back), plain(product), `${product.slug}: ida e volta pelo formulário`);
}

const base = { ...toInput(PRODUCTS[0]) };
const errorsOf = (patch) => Object.keys(fromInput({ ...base, ...patch }).errors);
assert.deepEqual(errorsOf({ cardPrice: '10,00', cashPrice: '20,00' }), ['cardPrice'], 'Cartão menor que à vista');
assert.deepEqual(errorsOf({ listPrice: '10,00' }), ['listPrice'], 'Preço "de" menor que à vista');
assert.deepEqual(errorsOf({ sku: 'x' }), ['sku']);
assert.deepEqual(errorsOf({ slug: 'Com Espaço' }), ['slug']);
assert.deepEqual(errorsOf({ category: 'nao-existe' }), ['category']);
assert.deepEqual(errorsOf({ image: 'https://site.com/foto.jpg' }), ['image'], 'Só fotos do próprio site');
assert.deepEqual(errorsOf({ specs: 'sem dois pontos' }), ['specs']);
assert.deepEqual(errorsOf({ summary: 'curto' }), ['summary']);
const created = fromInput({ ...base, slug: '', name: 'Broca de vídia 8 mm', sku: 'fm-9000', listPrice: '', badge: '', image: '', heavy: false }).product;
assert.equal(created.slug, 'broca-de-vidia-8-mm', 'Link gerado pelo nome');
assert.equal(created.sku, 'FM-9000', 'Código em maiúsculas');
assert.ok(!('listPrice' in created) && !('badge' in created) && !('image' in created) && !('heavy' in created), 'Campos vazios não são gravados');

console.log(`Passed: preços em reais, links, validações e ida e volta dos ${PRODUCTS.length} produtos do código pelo formulário.`);
