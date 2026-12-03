// Kit da Rua Acesa: carrega os pacotes exportados do Blender (public/rua/models/rua-<pacote>.glb, índice em
// rua-pacotes.json, montados por tools/rua-blender/montar_rua2.mjs) e monta as fachadas com vidro, letreiro,
// porta e luz que o código controla. Nomes, partes "__papel" e pontos: docs/Rua Acesa — guia de assets e nomes.md.
// Âmbar = negócio aceso; nada de lima nem roxo.
import {
  AdditiveBlending,
  Box3,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  Euler,
  Group,
  HemisphereLight,
  InstancedMesh,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  Sprite,
  SRGBColorSpace,
  SpriteMaterial,
  Vector2,
  Vector3,
  type Material,
  type MeshStandardMaterial,
  type Object3D,
  type Scene,
  type Texture,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { desenharIcone, type Icone } from "./icones";
import { escolher, lerNome, PACOTE_DA_PAGINA, type Pacote, type Pagina, type Papel } from "./nomes";

export const INDICE_URL = "/rua/models/rua-pacotes.json";

/** Cores lidas como lineares, como no resto da cena. */
export const raw = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace);
export const AMBER = new Color("#FFB547");
export const SIGNAL = new Color("#5B97FF");
const WHITE = new Color(1, 1, 1);

/** Multiplicador das cores originais (dia) para a noite azulada da Rua Acesa. */
const NIGHT_TINT = raw(0x736c64);
const NIGHT_TINT_NEAR = raw(0x4a463f);
const NIGHT_TINT_BG = raw(0x1e2230);
/** Luz quente de dentro da loja. */
const WARM = raw(0xffd2a0);
/** Luz de poste e farol: branco frio (âmbar é só para negócio aceso). */
export const COLD = raw(0xcfd9ff);

/** bg: prédios ao fundo; vizinho: sobrados ao lado das lojas; street: objetos; own: material só desta cópia. */
type Kind = "bg" | "vizinho" | "street" | "own";
/** Onde fica uma cópia: x, z, giro em Y, altura e escala. */
export type Posto = { x: number; z: number; rot?: number; y?: number; s?: number };
export type Ponto = { pos: Vector3; rotY: number };
type Indice = { pacotes?: Partial<Record<Pacote, { arquivo: string; v: string }>> };

export type Kit = {
  /** Cópia de uma peça pelo nome, já em metros e com Y para cima. */
  clone: (name: string, materials?: Kind) => Group;
  /** A primeira peça que existir (candidato terminado em "_" é uma família: "fach_lancheria_"). */
  find: (...candidatos: (string | undefined | null)[]) => string | null;
  /** Tamanho da peça (girada em Y). */
  size: (name: string, rot?: number) => Vector3;
  /** Pontos soltos do pacote da página (ponto_lote_*, ponto_camera_*…), sem o "ponto_". */
  pontos: Map<string, Ponto>;
  /** Cópia da "cena" do pacote da página (tudo no lugar em que está no Blender), ou null. */
  cena: () => Group | null;
  /** Várias cópias de uma peça num desenho só (origem no lugar; apoiada no chão). */
  instancias: (scene: Scene, name: string, lugares: Posto[], materials?: Kind) => void;
  /** Pacotes carregados ("base", "home"…). */
  pacotes: string[];
  textures: Texture[];
  dispose: () => void;
};

/** Brilho radial branco, para poças de luz, halos e vitrines. */
export function radialTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.35, "rgba(255,255,255,.45)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/** Porta de enrolar: lâminas horizontais em azul-aço. */
function shutterTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#4a5674";
  g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    g.fillStyle = "#5d6a8c";
    g.fillRect(0, y, 64, 3);
    g.fillStyle = "#2f3850";
    g.fillRect(0, y + 6, 64, 2);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

/** Texto do letreiro em canvas (fonte da marca), em uma ou mais linhas, com ícone opcional à esquerda. */
export function signTexture(text: string | string[], family: string, icone?: Icone) {
  const lines = Array.isArray(text) ? text : [text];
  const multi = lines.length > 1;
  const W = 768;
  const H = multi ? 372 : 144;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0b1222";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.55)";
  g.lineWidth = 6;
  g.strokeRect(9, 9, W - 18, H - 18);
  g.fillStyle = "#ffffff";
  const lado = icone ? (multi ? 150 : 84) : 0;
  const vao = icone ? (multi ? 36 : 24) : 0;
  let size = multi ? 120 : 70;
  const largura = () => Math.max(...lines.map((l) => g.measureText(l).width));
  g.font = `800 ${size}px ${family}`;
  while (largura() > W - 78 - lado - vao && size > 26) { size -= 2; g.font = `800 ${size}px ${family}`; }
  const x0 = (W - (largura() + lado + vao)) / 2;
  if (icone) desenharIcone(g, icone, x0, (H - lado) / 2, lado);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const cx = x0 + lado + vao + largura() / 2;
  lines.forEach((l, i) => g.fillText(l, cx, H / 2 + 4 + (i - (lines.length - 1) / 2) * size * 1.12));
  const t = new CanvasTexture(c);
  t.anisotropy = 4;
  return { texture: t };
}

/** Pino de mapa em 2D, com furo de verdade (vê-se a rua através dele). */
function pinoTexture() {
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 256;
  const g = c.getContext("2d")!;
  const r = 84;
  const cx = 96;
  const cy = 92;
  g.beginPath();
  // cabeça redonda que afunila em curva até a ponta, embaixo
  g.moveTo(cx, 250);
  g.bezierCurveTo(cx - 12, 206, cx - r, 168, cx - r, cy);
  g.arc(cx, cy, r, Math.PI, 0, false);
  g.bezierCurveTo(cx + r, 168, cx + 12, 206, cx, 250);
  g.closePath();
  g.moveTo(cx + 33, cy);
  g.arc(cx, cy, 33, 0, Math.PI * 2, true);
  const gr = g.createLinearGradient(0, 8, 0, 250);
  gr.addColorStop(0, "#7fb0ff");
  gr.addColorStop(0.55, "#4f8dff");
  gr.addColorStop(1, "#2f6bea");
  g.fillStyle = gr;
  g.fill("evenodd");
  g.lineWidth = 5;
  g.lineJoin = "round";
  g.strokeStyle = "rgba(255,255,255,.85)";
  g.stroke();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Pino da busca: 2D, sempre virado para a câmera, com a ponta na origem do grupo. `textures` recebe o que liberar. */
export function criarPino(glow: Texture, textures: Texture[]) {
  const tex = pinoTexture();
  textures.push(tex);
  const g = new Group();
  const halo = new Sprite(new SpriteMaterial({ map: glow, color: raw(0x5b97ff), transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false }));
  halo.scale.set(3.4, 3.4, 1);
  halo.position.y = 1.75;
  const pino = new Sprite(new SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthWrite: false, fog: false }));
  pino.center.set(0.5, 0.02);
  pino.scale.set(2.1, 2.8, 1);
  pino.renderOrder = 5;
  g.add(halo, pino);
  return g;
}

/** Interior aceso visto pelos vãos de uma fachada sem vidro: mais claro embaixo, prateleiras sugeridas. */
function vitrineTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, "#b9b9b9");
  gr.addColorStop(0.5, "#ffffff");
  gr.addColorStop(1, "#d8d8d8");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = "rgba(0,0,0,.28)";
  for (const y of [22, 40]) g.fillRect(0, y, 128, 2);
  for (let i = 0; i < 16; i++) g.fillRect(4 + i * 8, (i % 2 ? 40 : 22) - 4 - (i % 3) * 2, 5, 4 + (i % 3) * 2);
  return new CanvasTexture(c);
}

// ---------- partes e pontos ----------
/** As partes de uma peça com um papel ("__luz", "__vitrine"…). */
export function partes(root: Object3D, papel: Papel): Object3D[] {
  const out: Object3D[] = [];
  root.traverse((o) => { if (o !== root && lerNome(o.name).papel === papel) out.push(o); });
  return out;
}

/** Posição (no mundo) de um ponto dentro de uma peça, ex.: "pino" para ponto_pino. */
export function pontoEm(root: Object3D, nome: string): Vector3 | null {
  root.updateMatrixWorld(true);
  let found: Vector3 | null = null;
  root.traverse((o) => { if (!found && lerNome(o.name).ponto === nome) found = o.getWorldPosition(new Vector3()); });
  return found;
}

export const malhas = (o: Object3D) => {
  const out: Mesh[] = [];
  o.traverse((x) => { if ((x as Mesh).isMesh) out.push(x as Mesh); });
  return out;
};

const mapMaterials = (mesh: Mesh, fn: (m: Material) => Material) => {
  mesh.material = Array.isArray(mesh.material) ? mesh.material.map(fn) : fn(mesh.material);
};

/** Pixels da textura de luz (uma leitura por textura). */
const pixels = new WeakMap<Texture, ImageData | null>();
function pixelsDe(t: Texture) {
  if (!pixels.has(t)) {
    const img = t.image as (CanvasImageSource & { width: number; height: number }) | null;
    let data: ImageData | null = null;
    if (img?.width) {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d", { willReadFrequently: true });
      g?.drawImage(img, 0, 0);
      data = g?.getImageData(0, 0, c.width, c.height) ?? null;
    }
    pixels.set(t, data);
  }
  return pixels.get(t) ?? null;
}

/** A malha cai numa parte apagada da textura de luz (vidro novo, sem UV)? */
function semLuz(mesh: Mesh, t: Texture) {
  const uv = mesh.geometry.getAttribute("uv");
  const img = pixelsDe(t);
  if (!uv) return true;
  if (!img) return false;
  const p = new Vector2();
  const passo = Math.max(1, Math.floor(uv.count / 24));
  for (let i = 0; i < uv.count; i += passo) {
    t.transformUv(p.set(uv.getX(i), uv.getY(i)));
    const x = Math.min(img.width - 1, Math.floor((p.x - Math.floor(p.x)) * img.width));
    const y = Math.min(img.height - 1, Math.floor((p.y - Math.floor(p.y)) * img.height));
    if (img.data[(y * img.width + x) * 4] > 40) return false;
  }
  return true;
}

/** O amarelo das janelas acesas da textura de luz. */
const JANELA = new Color("#e9b460");

/** Troca o material das malhas de uma parte por cópias que acendem (a própria textura vira luz). */
export function acender(part: Object3D, cor: Color, usarLuz = false): MeshLambertMaterial[] {
  const out: MeshLambertMaterial[] = [];
  for (const mesh of malhas(part)) {
    mapMaterials(mesh, (src) => {
      const m = (src as MeshLambertMaterial).clone();
      // com textura de luz no modelo, ela desenha o que acende; sem ela, a própria cor
      m.emissiveMap = usarLuz && m.emissiveMap ? m.emissiveMap : m.map ?? null;
      m.emissive = cor.clone();
      if (usarLuz && m.emissiveMap && semLuz(mesh, m.emissiveMap)) {
        m.emissiveMap = null;
        m.emissive.multiply(JANELA);
      }
      m.emissiveIntensity = 0;
      out.push(m);
      return m;
    });
  }
  return out;
}

/** Brilho de lâmpada de rua (halo e poça no chão), em branco frio. */
export function lampGlow(scene: Scene, glow: Texture, x: number, y: number, z: number) {
  const sprite = new Sprite(new SpriteMaterial({ map: glow, color: COLD.clone(), transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }));
  sprite.scale.set(2.2, 2.2, 1);
  sprite.position.set(x, y, z);
  const pool = new Mesh(new PlaneGeometry(5, 5), new MeshBasicMaterial({ map: glow, color: raw(0x56669a), transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(x, 0.05, z);
  scene.add(sprite, pool);
  return { sprite, pool };
}

/** Luz da noite: céu azulado, lua fria e um rebatimento quente da rua, para o tijolo não ficar arroxeado. */
export function iluminar(scene: Scene) {
  const ceu = new HemisphereLight(raw(0x4a648c), raw(0x0b0d12), 0.72 * Math.PI);
  scene.add(ceu);
  const lua = new DirectionalLight(raw(0xa9c0e8), 0.42 * Math.PI);
  lua.position.set(-20, 30, 25);
  const rebate = new DirectionalLight(raw(0xffc890), 0.2 * Math.PI);
  rebate.position.set(8, 4, 22);
  scene.add(lua, rebate);
  return ceu;
}

// ---------- carregar ----------
/** Carrega o pacote base e o da página (o mesmo nome na página substitui o da base). */
export async function loadKit(pagina: Pagina): Promise<Kit> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const textures: Texture[] = [];
  const fontes = new Map<string, Object3D>();
  const pontos = new Map<string, Ponto>();
  const roots: Object3D[] = [];
  const cenas: Object3D[] = [];
  const pacotes: string[] = [];
  const shared = new Map<string, MeshLambertMaterial>();
  const sizes = new Map<string, Vector3>();

  const night = (src: Material, kind: Kind) => {
    const s = src as MeshStandardMaterial;
    const key = `${src.uuid}:${kind}`;
    if (kind !== "own" && shared.has(key)) return shared.get(key)!;
    const m = new MeshLambertMaterial({
      map: s.map ?? null,
      color: (kind === "bg" ? NIGHT_TINT_BG : kind === "vizinho" ? NIGHT_TINT_NEAR : NIGHT_TINT).clone().multiply(s.color ?? WHITE),
      emissiveMap: s.emissiveMap ?? null,
      emissive: s.emissiveMap ? raw(0xffd9a0) : s.emissive?.clone() ?? new Color(0),
      emissiveIntensity: kind === "bg" ? 0.2 : kind === "vizinho" ? 0.3 : kind === "street" ? 0.55 : 0,
      side: s.side,
      transparent: s.transparent,
      opacity: s.opacity,
      alphaTest: s.alphaTest,
      vertexColors: s.vertexColors,
    });
    if (s.map) textures.push(s.map);
    if (s.emissiveMap) textures.push(s.emissiveMap);
    if (kind !== "own") shared.set(key, m);
    return m;
  };
  const toNight = (o: Object3D, kind: Kind) => o.traverse((x) => { if ((x as Mesh).isMesh) mapMaterials(x as Mesh, (m) => night(m, kind)); });

  const clone = (name: string, kind: Kind = "street") => {
    const src = fontes.get(name);
    const g = new Group();
    g.name = name;
    if (!src) {
      console.warn(`[rua] peça ausente: ${name}`);
      return g;
    }
    const copy = src.clone(true);
    toNight(copy, kind);
    g.add(copy);
    return g;
  };

  const kit: Kit = {
    clone,
    find: (...candidatos) => escolher(fontes.keys(), candidatos),
    size: (name, rot = 0) => {
      const key = `${name}:${rot}`;
      if (!sizes.has(key)) {
        const g = clone(name, "street");
        g.rotation.y = rot;
        sizes.set(key, boxOf(g).getSize(new Vector3()));
      }
      return sizes.get(key)!.clone();
    },
    instancias: (scene, name, lugares, kind = "street") => {
      if (!lugares.length || !fontes.has(name)) return;
      const src = clone(name, kind);
      const chao = -boxOf(src).min.y;
      const dummy = new Group();
      const mat = new Matrix4();
      for (const mesh of malhas(src)) {
        const im = new InstancedMesh(mesh.geometry, mesh.material, lugares.length);
        lugares.forEach((l, i) => {
          const s = l.s ?? 1;
          dummy.position.set(l.x, (l.y ?? 0) + chao * s, l.z);
          dummy.rotation.y = l.rot ?? 0;
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          im.setMatrixAt(i, mat.multiplyMatrices(dummy.matrix, mesh.matrixWorld));
        });
        im.computeBoundingSphere();
        scene.add(im);
      }
    },
    pontos,
    cena: () => {
      if (!cenas.length) return null;
      const g = new Group();
      g.name = "cena";
      for (const c of cenas) {
        const copy = c.clone(true);
        for (const top of copy.children) toNight(top, lerNome(top.name).categoria === "fundo" ? "bg" : "street");
        g.add(copy);
      }
      return g;
    },
    pacotes,
    textures,
    dispose: () => {
      shared.forEach((m) => m.dispose());
      roots.forEach((r) => r.traverse((o) => (o as Mesh).geometry?.dispose()));
    },
  };

  const indice = (await fetch(INDICE_URL).then((r) => (r.ok ? r.json() : null)).catch(() => null)) as Indice | null;
  const proprio = PACOTE_DA_PAGINA[pagina];
  const lista = (["base", proprio] as Pacote[]).filter((p) => indice?.pacotes?.[p]);
  const loaded = await Promise.all(lista.map((p) => {
    const e = indice!.pacotes![p]!;
    return loader.loadAsync(`/rua/models/${e.arquivo}?v=${e.v}`).then((g) => ({ p, scene: g.scene })).catch((err) => {
      console.warn(`[rua] pacote ${p} não carregou`, err);
      return null;
    });
  }));
  for (const item of loaded) {
    if (!item) continue;
    pacotes.push(item.p);
    roots.push(item.scene);
    item.scene.updateMatrixWorld(true);
    for (const node of [...item.scene.children]) {
      if (/^cena(_?\d+)?$/.test(node.name)) {
        if (item.p === proprio) cenas.push(node);
        continue;
      }
      const info = lerNome(node.name);
      if (info.ponto) {
        if (item.p === proprio) pontos.set(info.ponto, { pos: node.position.clone(), rotY: new Euler().setFromQuaternion(node.quaternion, "YXZ").y });
        continue;
      }
      fontes.set(node.name, node);
    }
  }
  if (!fontes.size) throw new Error("nenhum pacote da rua carregou");
  return kit;
}

/** Caixa de uma peça já posicionada (coordenadas do mundo). */
export const boxOf = (o: Object3D) => {
  o.updateMatrixWorld(true);
  return new Box3().setFromObject(o);
};

// ---------- cena montada no Blender ----------
export type CenaViva = {
  /** Postes (calc_ e rua_ com __luz): halo e poça. */
  lamps: { sprite: Sprite; pool: Mesh }[];
  /** Fundo: janelas que acendem com a cidade. */
  bg: Set<MeshLambertMaterial>;
  /** Luzes fixas: lâmpadas de poste, faróis. */
  luzes: MeshLambertMaterial[];
  /** Crescimento: acende no capítulo do crescimento. */
  cres: MeshLambertMaterial[];
  /** cres_ com __letreiro (outdoor) e __tela (telão). */
  letreiros: Mesh[];
  telas: Mesh[];
};

/** Põe a "cena" do pacote da página e devolve o que o código anima nela. */
export function montarCena(scene: Scene, kit: Kit, glow: Texture): CenaViva | null {
  const c = kit.cena();
  if (!c) return null;
  scene.add(c);
  c.updateMatrixWorld(true);
  const viva: CenaViva = { lamps: [], bg: new Set(), luzes: [], cres: [], letreiros: [], telas: [] };
  for (const top of c.children.flatMap((x) => x.children)) {
    const cat = lerNome(top.name).categoria;
    if (cat === "fundo") malhas(top).forEach((m) => (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => viva.bg.add(x as MeshLambertMaterial)));
    for (const part of partes(top, "luz")) {
      const p = part.getWorldPosition(new Vector3());
      if (cat === "calc" || cat === "rua") viva.lamps.push(lampGlow(scene, glow, p.x, p.y, p.z));
      const mats = acender(part, cat === "cres" ? AMBER : cat === "fundo" ? raw(0xffd9a0) : COLD);
      if (cat === "fundo") mats.forEach((m) => viva.bg.add(m));
      else if (cat === "cres") viva.cres.push(...mats);
      else viva.luzes.push(...mats);
    }
    if (cat === "cres") {
      partes(top, "letreiro").forEach((p) => viva.letreiros.push(...malhas(p)));
      partes(top, "tela").forEach((p) => viva.telas.push(...malhas(p)));
    }
  }
  return viva;
}

// ---------- fachadas
export type ShopSpec = {
  id: string;
  /** Fachada: candidatos em ordem ("fach_voce_" é a família fach_voce_01, _02…). */
  fachada: string[];
  /** Interior, quando existir (mesma origem da fachada). */
  interior?: string;
  /** Tom da parede dos andares (multiplica a cor), para sobrados iguais não parecerem cópias. */
  tom?: number;
  /** Letreiro desenhado em código: na parte __letreiro, ou numa placa na faixa da loja. */
  sign?: string;
  /** Ícone do ramo, à esquerda do nome na placa. */
  icone?: Icone;
  /** Altura da placa (o padrão é a faixa acima do vidro). */
  signY?: number;
  /** Letras 3D na faixa da loja (candidatos) e a escala delas. */
  letras?: string[];
  letrasScale?: number;
  /** Objeto grande sobre a marquise (candidatos), que gira devagar. */
  topo?: string[];
  topoScale?: number;
  /** Placa presa na parede, à direita (candidatos). */
  wallSign?: string[];
  /** Quem é e o que resolve (rótulo ao passar o mouse). */
  label: string;
  solution?: string;
  href?: string;
  /** x da porta em relação ao meio da loja (por onde os pins entram). */
  porta?: number;
  /** "you": a fachada do visitante (porta de enrolar); "rival": o concorrente aceso. */
  role?: "you" | "rival";
};

/** Onde a fachada fica: a frente em `front` e, no x, a borda esquerda, a direita ou o meio. */
export type Lugar = { front: number; left?: number; right?: number; cx?: number };

export type Shop = {
  spec: ShopSpec;
  group: Group;
  interior: Group | null;
  /** Caixa invisível para o raio do mouse. */
  hit: Mesh;
  cx: number;
  cz: number;
  w: number;
  /** Altura da loja (o térreo); o prédio pode ser mais alto. */
  h: number;
  top: number;
  d: number;
  /** z do vidro. */
  face: number;
  /** ponto_pino da fachada ou, sem ele, um lugar acima da marquise. */
  pino: Vector3;
  level: number;
  hover: number;
  /** Acende vidro, letreiro, luzes, interior e a poça na calçada (0 a 1); vira a placa. */
  paint: (level: number) => void;
  /** Porta de enrolar (só a do visitante): 0 fechada, 1 aberta. */
  shutter?: (open: number) => void;
  /** Andares de cima: as janelas acendem com a cidade, não com a loja. */
  andares: MeshLambertMaterial[];
  topo: Group | null;
  /** Troca o nome na placa. */
  letreiro: (texto: string) => void;
  /** Opacidade do vidro (1 = como no modelo), para ver o interior de perto. */
  vidro: (opacidade: number) => void;
};

let glowTex: Texture | null = null;
let vitTex: Texture | null = null;
const DARK = new Color("#0A1120");
const VITRINE = new Color("#FFC98C");

const materiaisDe = (mesh: Mesh) => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as MeshLambertMaterial[];
const ANDAR = /stack|andar/i;

/** Monta uma fachada encostada na calçada. Devolve o objeto que a cena acende, apaga e testa com o mouse. */
export function placeShop(scene: Scene, kit: Kit, spec: ShopSpec, at: Lugar, family: string, textures: Texture[]): Shop {
  glowTex ??= radialTexture();
  if (!textures.includes(glowTex)) textures.push(glowTex);

  const name = kit.find(...spec.fachada) ?? spec.fachada[0];
  const group = kit.clone(name, "own");
  scene.add(group);

  // prédio de vários andares: a parede dos andares marca o alinhamento da calçada (marquise e toldo passam dele)
  const altos: Object3D[] = [];
  group.traverse((o) => { if (ANDAR.test(o.name)) altos.push(o); });
  const caixa = (objs: Object3D[]) => objs.reduce((b, o) => b.union(boxOf(o)), new Box3());
  const terreo: Object3D[] = [];
  group.traverse((o) => { if (o.name === `${name}_corpo`) terreo.push(o); });
  let parede = altos.length ? caixa(altos) : boxOf(group);
  if (parede.isEmpty()) parede = new Box3(new Vector3(-2.5, 0, -5), new Vector3(2.5, 3, 0));
  const bw = parede.max.x - parede.min.x;
  const left = at.left ?? (at.right !== undefined ? at.right - bw : (at.cx ?? 0) - bw / 2);
  group.position.set(left - parede.min.x, 0, at.front - parede.max.z);
  parede.translate(group.position);
  group.updateMatrixWorld(true);
  const base = terreo.length ? caixa(terreo) : parede;
  const w = bw;
  const h = Math.min(base.max.y, 3.4);
  const top = boxOf(group).max.y;
  const d = parede.max.z - parede.min.z;
  const cx = (parede.min.x + parede.max.x) / 2;
  const cz = (parede.min.z + parede.max.z) / 2;

  const intName = spec.interior ? kit.find(spec.interior) : null;
  let interior: Group | null = null;
  if (intName) {
    interior = kit.clone(intName, "own");
    interior.position.copy(group.position);
    scene.add(interior);
  }

  const controlled = new Set<Material>();
  const lights: MeshLambertMaterial[] = [];

  // vidro: as partes __luz (e __vitrine) da fachada
  const vidros = [...partes(group, "luz"), ...partes(group, "vitrine")];
  const glass: { m: MeshLambertMaterial; base: Color }[] = [];
  for (const p of vidros) for (const m of acender(p, raw(0xffcf8a), true)) {
    if (interior) { m.transparent = true; m.opacity = 0.35; m.depthWrite = false; }
    glass.push({ m, base: m.color.clone() });
    controlled.add(m);
  }
  const vidro = vidros.length ? caixa(vidros) : null;
  const ray = new Raycaster(new Vector3(cx, 1.1, at.front + 4), new Vector3(0, 0, -1));
  const portas = partes(group, "porta");
  const portaBox = portas.length ? caixa(portas) : null;
  const face = vidro ? vidro.max.z : ray.intersectObject(group, true)[0]?.point.z ?? at.front;
  // até onde a frente do térreo avança (marquise, toldo)
  const frente = Math.max(base.max.z, at.front);

  // fachada sem vidro: a luz de dentro aparece pelos vãos (ou atrás da porta de enrolar)
  let vitMat: MeshBasicMaterial | null = null;
  if (!vidro && !interior && altos.length && base.max.y < 5) {
    vitTex ??= vitrineTexture();
    if (!textures.includes(vitTex)) textures.push(vitTex);
    vitMat = new MeshBasicMaterial({ map: vitTex, color: DARK.clone() });
    const vw = portaBox ? portaBox.max.x - portaBox.min.x + 0.1 : w * 0.86;
    const vh = portaBox ? portaBox.max.y : h - 0.35;
    const vit = new Mesh(new PlaneGeometry(vw, vh), vitMat);
    vit.position.set(portaBox ? (portaBox.min.x + portaBox.max.x) / 2 : cx, vh / 2 + 0.03, (portaBox ? portaBox.min.z : Math.min(face, at.front - 0.2)) - 0.3);
    scene.add(vit);
  }

  // poça de luz âmbar na calçada
  const pool = new Mesh(new PlaneGeometry(w * 1.15, 3.6), new MeshBasicMaterial({
    map: glowTex, color: new Color(0), transparent: true, blending: AdditiveBlending, depthWrite: false,
  }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(cx, 0.03, at.front + 1.3);
  scene.add(pool);

  // letreiro com o nome da loja: na parte __letreiro ou numa placa na faixa
  let signMat: MeshBasicMaterial | null = null;
  const letParts = partes(group, "letreiro");
  if (spec.sign) {
    const { texture } = signTexture(spec.sign, family, spec.icone);
    textures.push(texture);
    signMat = new MeshBasicMaterial({ map: texture, color: raw(0x3a4866) });
    controlled.add(signMat);
    if (letParts.length) letParts.forEach((p) => malhas(p).forEach((mesh) => { mesh.material = signMat!; }));
    else {
      const bwide = Math.min(w * 0.82, 4);
      const bh = bwide * (144 / 768);
      const lado = new MeshLambertMaterial({ color: raw(0x10182c) });
      const board = new Mesh(new BoxGeometry(bwide, bh, 0.12), [lado, lado, lado, lado, signMat, lado]);
      board.position.set(cx, spec.signY ?? h - bh / 2 - 0.02, frente + 0.08);
      scene.add(board);
    }
  } else letParts.forEach((p) => lights.push(...acender(p, WHITE)));
  if (interior) for (const p of partes(interior, "luz")) lights.push(...acender(p, WARM));

  const peca = (cands: string[] | undefined) => {
    const n = cands ? kit.find(...cands) : null;
    if (!n) return null;
    const g = kit.clone(n, "own");
    scene.add(g);
    return g;
  };
  const letras = peca(spec.letras);
  if (letras) {
    letras.scale.setScalar(spec.letrasScale ?? 1);
    const b = boxOf(letras);
    letras.position.set(cx - (b.min.x + b.max.x) / 2, (spec.signY ?? h - 0.35) - (b.min.y + b.max.y) / 2, frente + 0.06 - b.min.z);
    lights.push(...acender(letras, WHITE));
  }
  const placaParede = peca(spec.wallSign);
  if (placaParede) {
    const b = boxOf(placaParede);
    placaParede.position.set(parede.max.x - 0.28 - (b.min.x + b.max.x) / 2, 1.45 - b.min.y, at.front + 0.1 - b.min.z);
    lights.push(...acender(placaParede, WHITE));
  }
  const topo = peca(spec.topo);
  if (topo) {
    topo.scale.setScalar(spec.topoScale ?? 1);
    const b = boxOf(topo);
    topo.position.set(cx, h + 0.04 - b.min.y, at.front + (b.max.z - b.min.z) / 2 - 0.1);
    lights.push(...acender(topo, raw(0xffe6c8)));
  }
  lights.forEach((m) => controlled.add(m));

  // placa ABERTO/FECHADO: gira em volta do ponto em que está pendurada
  const placas = partes(group, "placa").map((p) => ({ p, base: p.rotation.y }));

  // porta de enrolar do visitante: a parte __porta do modelo ou uma porta desenhada sobre o vidro
  let shutter: Shop["shutter"];
  if (spec.role === "you") {
    if (portas.length) {
      // encolhe para cima, onde quer que esteja a origem da porta
      const lista = portas.map((p) => ({ p, esc: p.scale.y, y: p.position.y, alto: boxOf(p).max.y - p.getWorldPosition(new Vector3()).y }));
      shutter = (open) => lista.forEach(({ p, esc, y, alto }) => {
        const k = Math.max(0.02, 1 - open);
        p.scale.y = esc * k;
        p.position.y = y + alto * (1 - k);
        p.visible = open < 0.995;
      });
    } else {
      const tex = shutterTexture();
      textures.push(tex);
      const sw = vidro ? vidro.max.x - vidro.min.x + 0.06 : w * 0.86;
      const sh = vidro ? vidro.max.y : 2.35;
      const door = new Mesh(new PlaneGeometry(sw, sh), new MeshLambertMaterial({ map: tex, color: raw(0x39444c), side: DoubleSide }));
      door.geometry.translate(0, -sh / 2, 0);
      door.position.set(cx, sh, face + 0.07);
      const drum = new Mesh(new BoxGeometry(sw + 0.1, 0.22, 0.2), new MeshLambertMaterial({ color: raw(0x2a3350) }));
      drum.position.set(cx, sh + 0.02, face + 0.1);
      scene.add(door, drum);
      shutter = (open) => {
        const k = Math.max(0.02, 1 - open);
        door.scale.y = k;
        tex.repeat.set(1, (sh * k) / 2);
        door.visible = open < 0.995;
      };
      shutter(0);
    }
  }

  // o corpo do térreo brilha de leve com a loja; os andares seguem a cidade; o interior esquenta
  const materials: MeshLambertMaterial[] = [];
  const andares: MeshLambertMaterial[] = [];
  for (const mesh of malhas(group)) {
    let alto = false;
    for (let o: Object3D | null = mesh; o; o = o.parent) if (ANDAR.test(o.name)) alto = true;
    for (const m of materiaisDe(mesh)) if (!controlled.has(m) && m.isMeshLambertMaterial) (alto ? andares : materials).push(m);
  }
  if (spec.tom !== undefined) andares.forEach((m) => m.color.multiply(new Color(spec.tom)));
  const inside: { m: MeshLambertMaterial; base: Color }[] = [];
  if (interior) for (const mesh of malhas(interior)) for (const m of materiaisDe(mesh)) if (!controlled.has(m) && m.isMeshLambertMaterial) inside.push({ m, base: m.color.clone() });

  // caixa invisível para o mouse
  const hitGeo = new BoxGeometry(w, top, d);
  hitGeo.translate(0, top / 2, 0);
  const hit = new Mesh(hitGeo, new MeshBasicMaterial({ visible: false }));
  hit.position.set(cx, 0, cz);
  scene.add(hit);

  // pino: o ponto_pino do modelo, sempre à frente da placa e acima dela (e do objeto da marquise)
  const marcado = pontoEm(group, "pino");
  const pino = new Vector3(marcado?.x ?? cx, Math.max(marcado?.y ?? 0, h + 0.08, topo ? boxOf(topo).max.y + 0.1 : 0), Math.max(marcado?.z ?? 0, frente + 0.3));

  const tmp = new Color();
  const shop: Shop = {
    spec, group, interior, hit, cx, cz, w, h, top, d, face, andares, topo, shutter, level: -1, hover: 0,
    pino,
    letreiro: (texto) => {
      if (!signMat) return;
      const velha = signMat.map;
      const { texture } = signTexture(texto, family, spec.icone);
      signMat.map = texture;
      textures.push(texture);
      velha?.dispose();
    },
    vidro: (o) => {
      for (const { m } of glass) {
        const t = o < 0.995;
        if (m.transparent !== t) { m.transparent = t; m.depthWrite = !t; m.needsUpdate = true; }
        m.opacity = o;
      }
    },
    paint: (level) => {
      for (const { m, base: b } of glass) {
        m.color.copy(b).multiplyScalar(0.22 + level * 0.6);
        m.emissiveIntensity = level * 0.95;
      }
      if (vitMat) vitMat.color.copy(DARK).lerp(VITRINE, level * 0.85);
      (pool.material as MeshBasicMaterial).color.copy(AMBER).multiplyScalar(level * 0.55);
      for (const m of materials) m.emissiveIntensity = 0.03 + level * 0.9;
      for (const m of lights) m.emissiveIntensity = level * 0.8;
      for (const { m, base: b } of inside) m.color.copy(b).lerp(WARM, level * 0.85);
      if (signMat) signMat.color.copy(tmp.set(0x3a4866).lerp(AMBER, level));
      const turn = Math.min(1, Math.max(0, (level - 0.3) / 0.4));
      for (const { p, base: b } of placas) p.rotation.y = b + Math.PI * (1 - turn);
    },
  };
  hit.userData.shop = shop;
  return shop;
}
