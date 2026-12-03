/* eslint-disable @typescript-eslint/no-require-imports */
// Regras de nome dos pacotes da Rua Acesa: leitura de nomes, escolha de peças, layout, câmeras e a conferência
// do montar_rua2.mjs. node scripts/test-rua-nomes.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { pathToFileURL } = require('node:url');

const cache = new Map();
function load(file) {
  const abs = path.resolve(file);
  if (cache.has(abs)) return cache.get(abs);
  const exports = {};
  cache.set(abs, exports);
  const local = (spec) => {
    if (!spec.startsWith('.')) return require(spec);
    return load(path.join(path.dirname(abs), spec) + '.ts');
  };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(abs, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports, require: local, console: { warn: (...a) => { throw new Error(a.join(' ')); }, log: console.log } });
  return exports;
}
const plain = (v) => JSON.parse(JSON.stringify(v));

(async () => {
  const nomes = load('src/components/rua/world/nomes.ts');
  const lib = await import(pathToFileURL(path.resolve('tools/rua-blender/pacotes-lib.mjs')).href);

  // as duas cópias das regras são iguais
  for (const k of ['PREFIXOS', 'PAPEIS', 'SEGMENTOS', 'CAPITULOS', 'PACOTES']) assert.deepEqual(plain(nomes[k]), lib[k], `${k} igual em nomes.ts e pacotes-lib.mjs`);

  const casos = [
    ['fach_lancheria_01', { categoria: 'fach', papel: null, ponto: null, dono: 'fach_lancheria_01' }],
    ['fach_lancheria_01__vitrine', { categoria: 'fach', papel: 'vitrine', ponto: null, dono: 'fach_lancheria_01' }],
    ['fach_lancheria_01__luz_02', { categoria: 'fach', papel: 'luz', ponto: null, dono: 'fach_lancheria_01' }],
    // o three.js tira o ponto do ".001" do Blender e numera repetidos com "_1"
    ['calc_poste_01__luz001', { categoria: 'calc', papel: 'luz', ponto: null, dono: 'calc_poste_01' }],
    ['calc_poste_01__luz_1', { categoria: 'calc', papel: 'luz', ponto: null, dono: 'calc_poste_01' }],
    ['ponto_pino', { categoria: null, papel: null, ponto: 'pino', dono: '' }],
    ['ponto_pino_1', { categoria: null, papel: null, ponto: 'pino', dono: '' }],
    ['ponto_lote_lancheria', { categoria: null, papel: null, ponto: 'lote_lancheria', dono: '' }],
    ['ponto_camera_hero', { categoria: null, papel: null, ponto: 'camera_hero', dono: '' }],
    ['fach_x_01__brilho', { categoria: 'fach', papel: null, ponto: null, dono: 'fach_x_01__brilho' }],
    ['SM_Bld_Shop_01', { categoria: null, papel: null, ponto: null, dono: 'sm_bld_shop_01' }],
  ];
  for (const [nome, esperado] of casos) {
    assert.deepEqual(plain(nomes.lerNome(nome)), esperado, `nomes.ts lê ${nome}`);
    assert.deepEqual(lib.lerNome(nome), esperado, `pacotes-lib.mjs lê ${nome}`);
  }

  // escolher: família pelo prefixo (menor número), depois o nome exato
  const pecas = ['fach_lancheria_02', 'fach_lancheria_01', 'fach_lancheria_01__luz', 'fach_salao_01', 'let_pizza_01'];
  assert.equal(nomes.escolher(pecas, ['fach_lancheria_', 'fach_salao_01']), 'fach_lancheria_01');
  assert.equal(nomes.escolher(pecas, ['fach_moda_', 'fach_salao_01']), 'fach_salao_01');
  assert.equal(nomes.escolher(pecas, ['fach_moda_', 'fach_cafe_01']), null);
  assert.equal(nomes.escolher(pecas, [undefined, 'let_pizza_']), 'let_pizza_01');
  assert.equal(nomes.escolher(['fach_lancheria_01x'], ['fach_lancheria_']), null, 'família só com número no fim');

  // enfileirar: centrado em 0, com o vão entre as lojas
  const lefts = Array.from(nomes.enfileirar([4, 6], 1));
  assert.deepEqual(lefts, [-5.5, -0.5]);

  // layout da home: os centros batem com as câmeras
  const cam = load('src/components/rua/world/cameraKeys.ts');
  const layout = load('src/components/rua/world/street-layout.ts');
  const center = (id) => { const l = layout.LOTS.find((x) => x.id === id); return l.left + l.width / 2; };
  assert.ok(Math.abs(center('voce') - cam.STREET.youX) < 0.3, 'loja do visitante no x das câmeras');
  assert.ok(Math.abs(center('cafe') - cam.STREET.rivalX) < 0.3, 'concorrente no x das câmeras');
  for (const s of layout.SPECS) {
    assert.ok(nomes.SEGMENTOS.includes(s.id), `segmento ${s.id} conhecido`);
    assert.ok(layout.WIDTH[s.id] > 0, `largura de ${s.id}`);
  }
  // tudo que as lojas pedem está no pacote base montado (public/rua/models/rua-pacotes.json)
  const indice = JSON.parse(fs.readFileSync('public/rua/models/rua-pacotes.json', 'utf8'));
  const base = indice.pacotes.base.pecas;
  for (const s of layout.SPECS) for (const c of [s.fachada, s.letras, s.topo, s.wallSign]) if (c) assert.ok(nomes.escolher(base, c), `${s.id}: falta ${c.join(' ou ')} no pacote base`);
  for (const p of Object.values(indice.pacotes)) assert.ok(fs.existsSync(`public/rua/models/${p.arquivo}`), p.arquivo);
  // toda peça citada em ambiente.ts existe num pacote
  const todas = Object.values(indice.pacotes).flatMap((p) => p.pecas);
  for (const [, n] of fs.readFileSync('src/components/rua/world/ambiente.ts', 'utf8').matchAll(/"((?:fach|int|let|rua|veic|cres)_[a-z0-9_]+)"/g)) assert.ok(todas.includes(n), `ambiente.ts usa ${n}, que não está em nenhum pacote`);
  for (const id of Object.keys(layout.SOLUTION_OF)) assert.ok(layout.SPECS.some((s) => s.id === id), `SOLUTION_OF.${id} é um lote`);
  assert.equal(nomes.CAPITULOS.length, cam.cameraKeys.length, 'um capítulo por chave de câmera');
  assert.equal(nomes.CAPITULOS[cam.METHOD], 'metodo');

  // câmeras: mover a loja do visitante leva junto dor, método, gestão e final; o pacote pode ajustar cada chave
  const hero = plain(cam.cameraKeys[0]);
  cam.moverRua(20);
  assert.equal(cam.cameraKeys[1].pos[0], 13, 'dor acompanha a loja');
  assert.equal(cam.cameraKeys[8].tgt[0], 20.5, 'final acompanha a loja');
  assert.equal(cam.methodKey(0).tgt[0], 20, 'método gira em volta da loja');
  assert.deepEqual(plain(cam.cameraKeys[0]), hero, 'hero não depende da loja');
  cam.ajustarCamera(0, [1, 2, 3], undefined);
  assert.deepEqual(plain(cam.cameraKeys[0].pos), [1, 2, 3]);
  assert.deepEqual(plain(cam.cameraKeys[0].tgt), hero.tgt);
  cam.ajustarCamera(cam.METHOD, [9, 9, 9], [9, 9, 9]);
  assert.notDeepEqual(plain(cam.cameraKeys[cam.METHOD].pos), [9, 9, 9], 'o método não aceita câmera fixa');
  cam.moverRua(cam.STREET.youX);

  // conferência do montar_rua2.mjs, com um glTF mínimo montado aqui
  const acc = (min, max, count = 36) => ({ count, min, max });
  const gltf = (nodes, raiz, extra = {}) => ({
    scenes: [{ nodes: raiz }],
    nodes,
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
    accessors: [acc([-2.5, 0, -5], [2.5, 3.2, 0]), { count: 3600 }],
    ...extra,
  });
  const boa = gltf([
    { name: 'fach_lancheria_01', mesh: 0, children: [1, 2] },
    { name: 'fach_lancheria_01__vitrine' },
    { name: 'ponto_pino', translation: [0, 4, -2] },
  ], [0]);
  boa.accessors[1].count = 3000;
  const r1 = lib.conferir(boa, 'boa.glb', 'base');
  assert.deepEqual(r1.avisos, [], 'fachada certa não gera aviso');
  assert.deepEqual(r1.pecas, ['fach_lancheria_01']);

  const ruim = gltf([
    { name: 'SM_Bld_Shop_01', mesh: 0 },
    { name: 'fach_padaria_01', mesh: 0, scale: [0.01, 0.01, 0.01], rotation: [0.7071068, 0, 0, 0.7071068], children: [2] },
    { name: 'fach_padaria_01__brilho' },
    { name: 'ponto_camera_hero' },
    { name: 'cena', children: [5] },
    { name: 'fach_moda_01.001', mesh: 0 },
  ], [0, 1, 3, 4]);
  ruim.accessors[1].count = 15000;
  const r2 = lib.conferir(ruim, 'ruim.glb', 'base');
  const tem = (trecho) => assert.ok(r2.avisos.some((a) => a.includes(trecho)), `aviso: ${trecho}\n${r2.avisos.join('\n')}`);
  tem('sem prefixo conhecido');
  tem('aplique a escala');
  tem('rotação não aplicada');
  tem('triângulos (teto 4000)');
  tem('parece exportada em centímetros');
  tem('papel desconhecido');
  tem('pontos soltos vão no pacote da página');
  tem('lojas e interiores não entram na cena');
  assert.equal(r2.cena, 1);

  const home = gltf([{ name: 'ponto_lote_lancheria' }, { name: 'ponto_camera_metodo' }, { name: 'ponto_camera_final' }, { name: 'ponto_cliente_inicio' }], [0, 1, 2, 3]);
  const r3 = lib.conferir(home, 'home.glb', 'home');
  assert.deepEqual(r3.avisos.map((a) => a.split(' · ')[1].split(':')[0]), ['ponto_camera_metodo'], 'só a câmera do método é recusada');
  const pagina = lib.conferir(gltf([{ name: 'ponto_camera_longe' }, { name: 'ponto_alvo' }, { name: 'ponto_lote_moda' }], [0, 1, 2]), 'loja.glb', 'loja');
  assert.equal(pagina.avisos.length, 1, 'lote só na home');

  // preparar: o arquivo vira uma peça com o nome dele; sobras e texturas perdidas saem; carro 10× maior encolhe
  assert.equal(lib.nomeDoArquivo('rua_poste_iluminação_01.glb'), 'rua_poste_iluminacao_01');
  assert.equal(lib.nomeDoArquivo('rua_9__faixa.glb'), 'rua_9_faixa');
  const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'rua-teste-'));
  const gravar = (nome, json) => {
    let txt = Buffer.from(JSON.stringify(json));
    txt = Buffer.concat([txt, Buffer.alloc((4 - (txt.length % 4)) % 4, 0x20)]);
    const head = Buffer.alloc(20);
    head.write('glTF', 0, 'ascii'); head.writeUInt32LE(2, 4); head.writeUInt32LE(20 + txt.length, 8); head.writeUInt32LE(txt.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
    const file = path.join(tmp, nome);
    fs.writeFileSync(file, Buffer.concat([head, txt]));
    return file;
  };
  const cafe = lib.preparar(gravar('fach_cafe_01.glb', gltf([{ name: 'fach_cafe_01', mesh: 0 }, { name: 'SM_Stack', mesh: 0, translation: [0, 3, 0] }, { name: 'fach_moda_01', mesh: 0 }], [0, 1, 2], { materials: [{ normalTexture: { index: 0 } }], textures: [{ sampler: 0 }] })), new Set(['fach_cafe_01', 'fach_moda_01']));
  const raiz = cafe.json.scenes[0].nodes.map((i) => cafe.json.nodes[i]);
  assert.equal(raiz.length, 1);
  assert.equal(raiz[0].name, 'fach_cafe_01');
  assert.deepEqual(raiz[0].children.map((i) => cafe.json.nodes[i].name), ['fach_cafe_01_corpo', 'SM_Stack'], 'a sobra de outra peça sai');
  assert.equal(cafe.json.materials[0].normalTexture, undefined);
  // duas cores do mesmo andar no mesmo lugar: fica a escolhida (ou a última); o pino e a porta acompanham a peça
  const dupla = (manter) => lib.preparar(gravar('fach_moda_01.glb', gltf([
    { name: 'fach_moda_01', mesh: 0, children: [4] }, { name: 'andar_a', mesh: 0, translation: [0, 3, 0] }, { name: 'andar_b', mesh: 0, translation: [0, 3, 0] }, { name: 'ponto_pino' }, { name: 'fach_moda_01_porta' }, { name: 'ponto_camera_longe' },
  ], [0, 1, 2, 3, 5])), new Set(), manter).json;
  const nomesDe = (j) => j.nodes[j.scenes[0].nodes.at(-1)].children.map((i) => j.nodes[i].name);
  assert.deepEqual(nomesDe(dupla({})), ['fach_moda_01_corpo', 'andar_b', 'ponto_pino']);
  assert.deepEqual(nomesDe(dupla({ fach_moda_01: 'andar_a' })), ['fach_moda_01_corpo', 'andar_a', 'ponto_pino']);
  assert.ok(dupla({}).nodes.some((n) => n.name === 'fach_moda_01__porta'), 'porta com um _ só vira papel');
  assert.equal(dupla({}).nodes[dupla({}).scenes[0].nodes[0]].name, 'ponto_camera_longe', 'ponto de câmera continua solto');
  const grande = gltf([{ name: 'veic_carro_01', mesh: 0 }], [0]);
  grande.accessors[0] = acc([-12, 0, -25], [12, 18, 25]);
  const carro = lib.preparar(gravar('veic_carro_01.glb', grande));
  assert.deepEqual(carro.json.nodes[carro.json.scenes[0].nodes[0]].scale, [0.1, 0.1, 0.1]);
  fs.rmSync(tmp, { recursive: true, force: true });

  // as peças do interior citadas em efeitos.ts estão nos pacotes que o site baixa, e toda loja de "Acenda a Rua" existe na quadra
  const naHome = new Set(['base', 'home'].flatMap((p) => indice.pacotes[p].pecas));
  const citadas = [...fs.readFileSync('src/components/rua/world/efeitos.ts', 'utf8').matchAll(/por\("(int_[a-z0-9_]+)"/g)].map((m) => m[1]);
  assert.ok(citadas.length > 2, 'efeitos.ts cita as peças do interior');
  for (const p of citadas) assert.ok(naHome.has(p), `${p} está no pacote base ou home`);
  const lojas = [...fs.readFileSync('src/data/ruaShops.ts', 'utf8').matchAll(/id: "([a-z]+)"/g)].map((m) => m[1]);
  const lotes = load('src/components/rua/world/street-layout.ts').SPECS.map((x) => x.id);
  for (const id of lojas) assert.ok(lotes.includes(id), `${id} tem lote na quadra`);

  console.log('Passed: nomes, papéis e pontos (iguais no site e no script), escolha de peças, layout, câmeras móveis e conferência dos pacotes.');
})().catch((err) => { console.error(err); process.exit(1); });
