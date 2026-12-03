// O que existe em volta das lojas: chão, rua de ladrilhos, calçadas, postes, árvores, carros, prédios vizinhos,
// torres e outdoors, com as peças dos pacotes (tools/rua-blender/rua-uso.mjs diz o que entra em cada um).
// Usado pela home (street.ts) e, em versão menor, pelas páginas de solução (shopfront.ts). Uma "cena" montada no
// Blender substitui tudo isto (montarCena).
import {
  AdditiveBlending,
  Box3,
  BoxGeometry,
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  RepeatWrapping,
  Sprite,
  SpriteMaterial,
  Vector3,
  type Object3D,
  type Scene,
  type Texture,
} from "three";
import { desenharIcone } from "./icones";
import { boxOf, COLD, lampGlow, malhas, raw, signTexture, type Kit, type Posto } from "./street-kit";
import { RUA } from "./street-layout";

export type Lampada = { sprite: Sprite; pool: Mesh };
export type Ambiente = {
  lamps: Lampada[];
  /** Outdoors: acendem no capítulo do crescimento. */
  outdoors: MeshBasicMaterial[];
  /** Prédios vizinhos e torres: janelas que acompanham a cidade. */
  janelas: Set<MeshLambertMaterial>;
  /** Carros andando (segundos). */
  andar: (t: number) => void;
};

const PI = Math.PI;

/** Calçada de placas de concreto. */
function calcadaTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8d93a3";
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${i % 2 ? "255,255,255" : "0,0,0"},.035)`;
    g.fillRect((i * 53) % 118, (i * 37) % 118, 10, 8);
  }
  g.strokeStyle = "rgba(20,26,44,.55)";
  g.lineWidth = 3;
  g.strokeRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Chão da quadra: terreno, calçadas com meio-fio, praça em frente. */
export function montarChao(scene: Scene, textures: Texture[]) {
  const plano = (w: number, d: number, cor: number, z: number, y: number) => {
    const m = new Mesh(new PlaneGeometry(w, d), new MeshLambertMaterial({ color: raw(cor) }));
    m.rotation.x = -PI / 2;
    m.position.set(0, y, z);
    scene.add(m);
  };
  plano(400, 400, 0x070d1b, 0, RUA.piso - 0.03);
  plano(400, 60, 0x0a1d1a, RUA.praca + 30, -0.02);
  const calcada = (z0: number, z1: number) => {
    const tex = calcadaTexture();
    tex.repeat.set(300 / 1.6, (z1 - z0) / 1.6);
    textures.push(tex);
    const topo = new Mesh(new PlaneGeometry(300, z1 - z0), new MeshLambertMaterial({ map: tex, color: raw(0x39445f) }));
    topo.rotation.x = -PI / 2;
    topo.position.set(0, 0, (z0 + z1) / 2);
    scene.add(topo);
  };
  calcada(-14, RUA.meioFio);
  calcada(RUA.meioFio2, RUA.praca);
  const guia = new MeshLambertMaterial({ color: raw(0x4a5672) });
  for (const z of [RUA.meioFio + 0.08, RUA.meioFio2 - 0.08]) {
    const m = new Mesh(new BoxGeometry(300, -RUA.piso + 0.02, 0.16), guia);
    m.position.set(0, RUA.piso / 2 + 0.005, z);
    scene.add(m);
  }
}

/** Ladrilhos da rua: pista de cá com a faixa central tracejada, pista de lá lisa, faixas de pedestre. */
export function montarRua(scene: Scene, kit: Kit, meia: number, travessias: number[]) {
  const xs: number[] = [];
  for (let x = -meia; x <= meia; x += 5) xs.push(x);
  const faixa = (x: number) => travessias.some((t) => Math.abs(t - x) < 2.5);
  const z1 = RUA.meioFio + 2.5;
  const z2 = z1 + 5;
  const y = RUA.piso;
  kit.instancias(scene, "rua_2", xs.filter((x) => !faixa(x)).map((x) => ({ x, z: z1, rot: -PI / 2, y })));
  kit.instancias(scene, "rua_6", xs.filter((x) => !faixa(x)).map((x) => ({ x, z: z2, y })));
  kit.instancias(scene, "rua_9_faixa", xs.filter(faixa).flatMap((x) => [{ x, z: z1, y }, { x, z: z2, y }]));
}

/** Postes da calçada (globos) com luz branca fria. */
export function montarPostes(scene: Scene, kit: Kit, glow: Texture, lugares: Posto[]): Lampada[] {
  const nome = "rua_poste_iluminacao_02";
  if (!kit.find(nome)) return [];
  kit.instancias(scene, nome, lugares);
  const alto = kit.size(nome).y;
  return lugares.map((l) => lampGlow(scene, glow, l.x, alto - 0.45, l.z));
}

// ---------- carros ----------
/** Um carro com faróis; `girar(a)` gira as rodas (quando a origem delas está no eixo). */
function carro(scene: Scene, kit: Kit, nome: string, glow: Texture, farol = true) {
  if (!kit.find(nome)) return null;
  const g = new Group();
  const corpo = kit.clone(nome, "street");
  const b = boxOf(corpo);
  corpo.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  g.add(corpo);
  const rodas: Object3D[] = [];
  corpo.traverse((o) => {
    if (!/roda|wheel_/i.test(o.name)) return;
    const centro = new Box3().setFromObject(o).getCenter(new Vector3());
    if (o.getWorldPosition(new Vector3()).distanceTo(centro) < 0.25) rodas.push(o);
  });
  const frente = (b.max.z - b.min.z) / 2;
  if (farol) {
    const mat = new SpriteMaterial({ map: glow, color: COLD.clone(), transparent: true, opacity: 0.8, blending: AdditiveBlending, depthWrite: false });
    for (const x of [-0.68, 0.68]) {
      const s = new Sprite(mat);
      s.scale.set(0.9, 0.9, 1);
      s.position.set(x, 0.75, frente + 0.05);
      g.add(s);
    }
    const chao = new Mesh(new PlaneGeometry(3.2, 7), new MeshBasicMaterial({ map: glow, color: raw(0x8aa0d8), transparent: true, opacity: 0.4, blending: AdditiveBlending, depthWrite: false }));
    chao.rotation.x = -PI / 2;
    chao.position.set(0, 0.03, frente + 3.2);
    g.add(chao);
  }
  scene.add(g);
  return { g, girar: (a: number) => rodas.forEach((r) => { r.rotation.x = a; }) };
}

export function estacionar(scene: Scene, kit: Kit, glow: Texture, nome: string, x: number, z: number, rot: number) {
  const c = carro(scene, kit, nome, glow, false);
  if (c) { c.g.position.set(x, RUA.piso, z); c.g.rotation.y = rot; }
}

/** Trânsito na pista de cá (mão brasileira: as lojas ficam à direita de quem passa, indo para −x). */
export function montarTransito(scene: Scene, kit: Kit, glow: Texture, nomes: string[], meia: number, vel = 6.5) {
  const lista = nomes.map((n) => carro(scene, kit, n, glow)).filter((c) => c !== null);
  const volta = (meia * 2) / vel + 7;
  lista.forEach((c) => { c.g.rotation.y = -PI / 2; });
  return (t: number) => lista.forEach((c, i) => {
    const s = (t + (volta / Math.max(1, lista.length)) * i) % volta;
    const x = meia - s * vel;
    c.g.visible = x > -meia;
    c.g.position.set(x, RUA.piso, RUA.meioFio + 3.6);
    c.girar(s * vel * 2.6);
  });
}

// ---------- prédios ----------
/** Um prédio atrás ou ao lado da quadra: meio em x, frente em z. */
function predio(scene: Scene, kit: Kit, nome: string, x: number, frente: number, rot: number, kind: "bg" | "street", janelas: Set<MeshLambertMaterial>) {
  if (!kit.find(nome)) return null;
  const o = kit.clone(nome, kind);
  o.rotation.y = rot;
  scene.add(o);
  const b = boxOf(o);
  o.position.set(x - (b.min.x + b.max.x) / 2, -b.min.y, frente - b.max.z);
  malhas(o).forEach((m) => (Array.isArray(m.material) ? m.material : [m.material]).forEach((x2) => janelas.add(x2 as MeshLambertMaterial)));
  return boxOf(o);
}

/** Fileira de sobrados encostados, a partir de uma borda (dir = 1 para a direita, −1 para a esquerda). */
function sobrados(scene: Scene, kit: Kit, borda: number, dir: 1 | -1, n: number) {
  const nomes = ["fach_residencial_02", "fach_residencial_01"];
  const larg = 5.12;
  nomes.forEach((nome, k) => {
    if (!kit.find(nome)) return;
    const lugares: Posto[] = [];
    for (let i = k; i < n; i += 2) lugares.push({ x: borda + dir * (larg * i + larg / 2), z: RUA.frente - 2.6 });
    kit.instancias(scene, nome, lugares, "vizinho");
  });
  return borda + dir * larg * n;
}

/** Outdoor num telhado: estrutura e anúncio (ou um texto nosso). */
function outdoor(scene: Scene, kit: Kit, x: number, y: number, z: number, escala: number, rot: number, anuncio: string | MeshBasicMaterial, saida: MeshBasicMaterial[]) {
  if (!kit.find("cres_outdoor_01_base")) return;
  const g = new Group();
  g.add(kit.clone("cres_outdoor_01_base"));
  if (typeof anuncio === "string") {
    if (!kit.find(anuncio)) return;
    const ad = kit.clone(anuncio, "own");
    for (const m of malhas(ad)) {
      const mat = new MeshBasicMaterial({ map: (m.material as MeshLambertMaterial).map, color: new Color(0x333333) });
      m.material = mat;
      saida.push(mat);
    }
    g.add(ad);
  } else {
    const face = new Mesh(new PlaneGeometry(4.19, 2.03), anuncio);
    face.position.set(0, 1.83, 0.31);
    g.add(face);
  }
  g.scale.setScalar(escala);
  g.rotation.y = rot;
  g.position.set(x, y, z);
  scene.add(g);
}

/** A rua da home em volta das lojas. `x0`/`x1`: bordas da quadra de lojas. */
export function montarHome(scene: Scene, kit: Kit, opts: { glow: Texture; family: string; textures: Texture[]; mobile: boolean; reduce: boolean; x0: number; x1: number; topoDe: (id: string) => { x: number; y: number } | null; xDe: (id: string) => number }): Ambiente {
  const { glow, family, textures, mobile, reduce, x0, x1, topoDe, xDe } = opts;
  const janelas = new Set<MeshLambertMaterial>();
  const outdoors: MeshBasicMaterial[] = [];
  const put = (nome: string, ...lugares: Posto[]) => kit.instancias(scene, nome, lugares);
  const longe = RUA.meioFio2;

  montarRua(scene, kit, 60, [-30, 30]);

  // quadra: sobrados dos dois lados, prédios de escritório atrás e torres longe
  const e = sobrados(scene, kit, x0, -1, mobile ? 4 : 7);
  const d = sobrados(scene, kit, x1, 1, mobile ? 4 : 7);
  predio(scene, kit, "fach_escritorios_01", -27, -9, 0, "bg", janelas);
  predio(scene, kit, "fach_escritoriospequenos_01", -5, -10, 0, "bg", janelas);
  predio(scene, kit, "fach_escritoriospequenos_01", 12, -13, 0, "bg", janelas);
  predio(scene, kit, "fach_escritorios_01", 32, -10, 0, "bg", janelas);
  if (!mobile) {
    predio(scene, kit, "fach_escritorios_quadrados_01", -14, -30, 0, "bg", janelas);
    predio(scene, kit, "fach_escritorios_quadrados_01", 20, -34, 0, "bg", janelas);
    predio(scene, kit, "fach_escritoriospequenos_01", e - 8, -1, 0, "bg", janelas);
    predio(scene, kit, "fach_escritoriospequenos_01", d + 8, -1, 0, "bg", janelas);
  }

  // calçada das lojas
  const z = 2.75;
  const lamps = montarPostes(scene, kit, glow, [
    ...[(x0 + xDe("salao")) / 2 - 1.2, xDe("lancheria") + 2.6, xDe("moda") - 2.6, x1 + 2.2].map((x) => ({ x, z })),
    ...[-26, -8, 26].map((x) => ({ x, z: longe + 0.6, rot: PI })),
  ]);
  put("rua_tree_01", { x: x0 - 3.2, z: 2.3, rot: 0.4 }, { x: x1 + 7, z: 2.2, rot: 2 });
  put("rua_tree_02", { x: x0 - 13, z: 2.3, rot: 1.2 }, { x: x1 + 16, z: 2.3, rot: 0.3 });
  put("rua_hidrante_01", { x: xDe("salao") + 2.4, z: 2.6 });
  put("rua_banco_01", { x: xDe("moda") + 0.4, z: 2.45, rot: PI });
  put("rua_planta_03", { x: xDe("salao") - 2.1, z: 0.45 }, { x: xDe("moda") - 2.1, z: 0.45 }, { x: xDe("moda") + 2.1, z: 0.45 });
  put("rua_planta_01", { x: xDe("emporio") - 2.9, z: 0.8 });
  put("rua_planta_02", { x: x1 + 1.2, z: 0.5 }, { x: xDe("ferragem") + 4.1, z: 0.5 });
  put("rua_lata_de_lixo_01", { x: xDe("ferragem") + 1.9, z: 2.75 });
  put("fach_atm_01", { x: xDe("emporio") + 3.5, z: 0.35 });
  put("rua_saco_de_lixo_01", { x: x0 - 0.8, z: 2.2, rot: 0.6 });
  put("rua_saco_de_lixo_02", { x: x0 - 1.5, z: 2.4 });
  put("rua_papel_chao_01", { x: xDe("voce") - 1.2, z: 1.9, y: 0.01, rot: 0.3 }, { x: xDe("lancheria") + 6, z: 5, y: RUA.piso + 0.01 });
  put("rua_papel_chao_02", { x: xDe("voce") + 1.5, z: 2.4, y: 0.01, rot: 1.1 });
  // caixas na ferragem, mesinhas na lancheria e no café
  put("int_ferragem_caixa_01", { x: xDe("ferragem") - 4.2, z: 0.5, rot: 0.2 }, { x: xDe("ferragem") - 3.5, z: 0.45, rot: -0.1 }, { x: xDe("ferragem") - 3.9, z: 0.5, y: 0.5, rot: 0.5 });
  put("int_ferragem_caixa_03", { x: xDe("ferragem") - 3.3, z: 1.2, rot: 0.7 });
  const mesas = [xDe("lancheria") - 1.5, xDe("cafe") - 1.5, xDe("cafe") + 1.2];
  put("int_lancheria_mesa_01", ...mesas.map((x) => ({ x, z: 1.6 })));
  put("int_lancheria_cadeira_01", ...mesas.flatMap((x) => [{ x: x - 0.95, z: 1.6, rot: PI / 2 }, { x: x + 0.95, z: 1.6, rot: -PI / 2 }]));
  const telhado = (id: string) => topoDe(id)?.y ?? 6.4;
  put("fach_aircon_01", { x: xDe("moda") + 1.2, z: -3.8, y: telhado("moda") }, { x: xDe("salao") - 1, z: -3.6, y: telhado("salao") });

  // semáforo e placa na travessia da direita
  put("rua_poste_iluminacao_01", { x: 26.6, z: 2.7, rot: 0 }, { x: -34, z: longe + 0.7, rot: PI }, { x: 34, z: longe + 0.7, rot: PI });
  put("rua_semaforo_carros_01", { x: 26.6, z: 2.7, y: 4.1 });
  put("rua_cone_01", { x: x0 - 5, z: 4.1, y: RUA.piso }, { x: x0 - 6.2, z: 4.3, y: RUA.piso });
  put("rua_barrier_01", { x: x0 - 7.8, z: 4.2, y: RUA.piso, rot: 0.1 });
  placaDaRua(scene, kit, family, textures, x1 + 2.2, 3.1, z);

  // praça em frente
  put("rua_carrocinha_01", { x: -10.5, z: longe + 1.3, rot: PI });
  put("rua_banco_01", { x: -15, z: longe + 1.2, rot: PI }, { x: 29, z: longe + 1.2, rot: PI });
  put("rua_tree_03", { x: -20, z: longe + 5, rot: 1 }, { x: 31, z: longe + 6, rot: 2.2 });
  put("rua_tree_02", { x: -31, z: longe + 4, rot: 2.6 }, { x: 38, z: longe + 3, rot: 0.9 });

  // carros: estacionados e passando
  estacionar(scene, kit, glow, "veic_carro_utilitario_01", xDe("emporio") - 1, RUA.meioFio + 1.25, -PI / 2);
  estacionar(scene, kit, glow, "veic_furgao_01", x1 + 8.5, RUA.meioFio + 1.25, -PI / 2);
  if (!mobile) estacionar(scene, kit, glow, "veic_carro_utilitario_02", -19, longe - 1.25, PI / 2);
  const andar = reduce || mobile ? () => undefined : montarTransito(scene, kit, glow, ["veic_carro_utilitario_02", "veic_furgao_01"], 58);

  // outdoors nos telhados: o nosso recado no meio, anúncios em volta
  const { texture } = signTexture(["NÃO BASTA", "ESTAR ONLINE."], family);
  textures.push(texture);
  const recado = new MeshBasicMaterial({ map: texture, color: new Color(0x333333) });
  recado.userData.recado = true;
  outdoors.push(recado);
  // sobre as lojas baixas, perto da beirada, para aparecerem inteiros por cima da rua
  const tel = (id: string, nome: string | MeshBasicMaterial, escala: number, rot = 0) => {
    const t = topoDe(id);
    if (t) outdoor(scene, kit, t.x, t.y - 0.03, -1, escala, rot, nome, outdoors);
  };
  tel("salao", "cres_outdoor_04", 1.12, -0.05);
  tel("lancheria", "cres_outdoor_06", 1.12, 0.04);
  tel("moda", "cres_outdoor_03", 1.12, -0.04);
  tel("voce", recado, 1.12);
  tel("cafe", "cres_outdoor_05", 1.12, 0.05);
  tel("emporio", "cres_outdoor_07", 1.4, -0.08);
  return { lamps, outdoors, janelas, andar };
}

/** Placa de rua "RUA ACESA" presa no poste. */
function placaDaRua(scene: Scene, kit: Kit, family: string, textures: Texture[], x: number, y: number, z: number) {
  if (!kit.find("let_street_main_01")) return;
  const g = new Group();
  g.add(kit.clone("let_street_main_01"));
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#1f4fd8";
  ctx.fillRect(0, 0, 512, 148);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 128);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 66px ${family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RUA ACESA", 300, 78);
  desenharIcone(ctx, "lampada", 24, 34, 80);
  const tex = new CanvasTexture(c);
  textures.push(tex);
  const face = new Mesh(new PlaneGeometry(1.28, 0.37), new MeshBasicMaterial({ map: tex, color: raw(0x9aa6c8) }));
  face.position.z = 0.02;
  g.add(face);
  g.position.set(x + 0.7, y, z);
  scene.add(g);
}

/** Vizinhança das páginas de solução: um trecho curto da mesma rua. */
export function montarTrecho(scene: Scene, kit: Kit, opts: { glow: Texture; mobile: boolean; reduce: boolean; x0: number; x1: number; foco: { cx: number; w: number }; kind: string }): Ambiente {
  const { glow, mobile, reduce, x0, x1, foco, kind } = opts;
  const put = (nome: string, ...lugares: Posto[]) => kit.instancias(scene, nome, lugares);
  montarRua(scene, kit, 40, []);
  sobrados(scene, kit, x0, -1, 3);
  sobrados(scene, kit, x1, 1, mobile ? 2 : 4);
  const z = 2.75;
  const f0 = foco.cx - foco.w / 2;
  const f1 = foco.cx + foco.w / 2;
  const lamps = montarPostes(scene, kit, glow, [{ x: f0 - 2.4, z }, { x: f1 + 4.6, z }, { x: f0 - 13, z }]);
  put("rua_tree_01", { x: x1 + 3, z: 2.3, rot: 0.6 });
  put("rua_hidrante_01", { x: f0 - 1, z: 2.6 });
  put("rua_planta_02", { x: f1 + 1.2, z: 0.5 });
  if (kind === "catalogo") {
    put("int_ferragem_caixa_01", { x: f1 - 0.8, z: 0.5, rot: 0.2 }, { x: f1 - 1.5, z: 0.5 }, { x: f1 - 1.1, z: 0.5, y: 0.5, rot: 0.5 });
    put("int_ferragem_caixa_03", { x: f1 - 2.1, z: 1, rot: 0.7 });
  } else if (kind === "cardapio") {
    const xs = [f1 - 1.1, f1 + 2.6];
    put("int_lancheria_mesa_01", ...xs.map((x) => ({ x, z: 1.7 })));
    put("int_lancheria_cadeira_01", ...xs.flatMap((x) => [{ x: x - 0.95, z: 1.7, rot: PI / 2 }, { x: x + 0.95, z: 1.7, rot: -PI / 2 }]));
  } else {
    put("rua_planta_03", { x: f0 + 0.4, z: 0.5 }, { x: f1 - 0.4, z: 0.5 });
    put("rua_banco_01", { x: f1 + 3, z: 2.4, rot: PI });
  }
  estacionar(scene, kit, glow, kind === "catalogo" ? "veic_furgao_01" : "veic_carro_utilitario_01", f1 + 7.5, RUA.meioFio + 1.25, -PI / 2);
  const andar = reduce || mobile ? () => undefined : montarTransito(scene, kit, glow, [kind === "catalogo" ? "veic_carro_utilitario_02" : "veic_furgao_01"], 40, 5.5);
  return { lamps, outdoors: [], janelas: new Set(), andar };
}
