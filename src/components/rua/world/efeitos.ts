// Efeitos da Rua Acesa que não são peças: o céu que anoitece com a rolagem, os pedidos em partículas âmbar que
// entram na loja e o interior da loja do visitante (peças int_ dos pacotes).
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  FogExp2,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  type HemisphereLight,
  type Scene,
  type Texture,
} from "three";
import { acender, malhas, raw, type Kit, type Shop } from "./street-kit";

const NIGHT = raw(0x060a14);
const DUSK = raw(0x17294e);

/** Céu do anoitecer: horizonte âmbar e azul fundo que somem quando a noite chega (0 = entardecer, 1 = noite). */
export function montarCeu(scene: Scene, textures: Texture[], luz: HemisphereLight) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#0b1832");
  gr.addColorStop(0.42, "#1d3f74");
  gr.addColorStop(0.66, "#5b7fa8");
  gr.addColorStop(0.8, "#e0a868");
  gr.addColorStop(0.9, "#b8672f");
  gr.addColorStop(1, "#2a2a3a");
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 256);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  textures.push(tex);
  const mat = new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const plano = new Mesh(new PlaneGeometry(520, 120), mat);
  plano.position.set(0, 44, -130);
  plano.renderOrder = -10;
  scene.add(plano);
  const fundo = (scene.background as Color).clone();
  scene.background = fundo;
  const base = luz.intensity;
  return (noite: number) => {
    const n = Math.min(1, Math.max(0, noite));
    mat.opacity = 1 - n;
    plano.visible = n < 0.995;
    fundo.copy(DUSK).lerp(NIGHT, n);
    (scene.fog as FogExp2 | null)?.color.copy(DUSK).lerp(NIGHT, n);
    luz.intensity = base * (1.75 - 0.75 * n);
  };
}

/** Pedidos: pontos âmbar que saem da rua e entram pela porta. `set(força, t)`. */
export function montarPedidos(scene: Scene, glow: Texture, alvos: { x: number; z: number; y?: number }[], n = 26) {
  const pos = new Float32Array(n * 3);
  const cor = new Float32Array(n * 3);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(pos, 3));
  geo.setAttribute("color", new BufferAttribute(cor, 3));
  const mat = new PointsMaterial({ map: glow, size: 0.62, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false });
  const pontos = new Points(geo, mat);
  pontos.frustumCulled = false;
  pontos.visible = false;
  scene.add(pontos);
  const de = Array.from({ length: n }, (_, i) => {
    const a = alvos[i % alvos.length];
    const s = Math.sin(i * 12.9898) * 43758.5453;
    const r = s - Math.floor(s);
    return { a, x: a.x + (r - 0.5) * 15, y: 1 + ((i * 7) % 10) / 6, z: a.z + 5 + ((i * 3) % 8), f: i / n };
  });
  return (forca: number, t: number) => {
    pontos.visible = forca > 0.01;
    if (!pontos.visible) return;
    de.forEach((d, i) => {
      const k = (t * 0.22 + d.f * 3.7) % 1;
      const e = k * k * (3 - 2 * k);
      pos[i * 3] = d.x + (d.a.x - d.x) * e;
      pos[i * 3 + 1] = d.y + ((d.a.y ?? 1.2) - d.y) * e + Math.sin(Math.PI * k) * 2;
      pos[i * 3 + 2] = d.z + (d.a.z - d.z) * e;
      const b = Math.sin(Math.PI * Math.min(1, k * 1.02)) * forca * (i / n < forca ? 1 : 0.4);
      cor[i * 3] = b;
      cor[i * 3 + 1] = b * 0.62;
      cor[i * 3 + 2] = b * 0.2;
    });
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };
}

/** Os produtos roxos do atlas ficam âmbar (a marca não usa roxo). */
function semRoxo(m: MeshLambertMaterial) {
  const troca = (v: string) => `{ vec3 c_ = ${v}; float r_ = smoothstep(0.03, 0.14, (min(c_.r, c_.b) - c_.g) / max(0.001, max(c_.r, c_.b))) * step(c_.r * 0.6, c_.b); ${v} = mix(c_, vec3(c_.b * 1.05, c_.b * 0.52, c_.b * 0.16), r_); }`;
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
${troca("diffuseColor.rgb")}`)
      .replace("#include <emissivemap_fragment>", `#ifdef USE_EMISSIVEMAP
vec4 emissiveColor = texture2D(emissiveMap, vEmissiveMapUv);
${troca("emissiveColor.rgb")}
totalEmissiveRadiance *= emissiveColor.rgb;
#endif`);
  };
  m.customProgramCacheKey = () => "rua-sem-roxo";
}

/** Interior da loja do visitante: prateleiras, balcão e o fundo aceso. `set(nível)` acende; o vidro abre com `entrar`. */
export function montarInterior(scene: Scene, kit: Kit, shop: Shop, glow: Texture) {
  const g = new Group();
  const x0 = shop.cx;
  const frente = shop.face;
  const fundo = shop.cz - shop.d / 2 + 0.25;
  const mats: MeshLambertMaterial[] = [];
  const por = (nome: string, x: number, z: number, rot = 0, y = 0.02, s = 1) => {
    if (!kit.find(nome)) return;
    const p = kit.clone(nome, "own");
    p.position.set(x0 + x, y, z);
    p.rotation.y = rot;
    p.scale.setScalar(s);
    g.add(p);
    const acesos = malhas(p).flatMap((m) => acender(m, raw(0xffdfb4)));
    acesos.forEach(semRoxo);
    mats.push(...acesos);
  };
  // forro da sala: parede do fundo, laterais e chão (por dentro da fachada), para a luz ter onde bater
  const parede = new MeshLambertMaterial({ color: raw(0x3d3022), emissive: raw(0xc98544), emissiveIntensity: 0, side: DoubleSide });
  const chao = new MeshLambertMaterial({ color: raw(0x33281c), emissive: raw(0x9a5f2c), emissiveIntensity: 0 });
  const prof = frente - 0.15 - fundo;
  const w = shop.w - 0.3;
  const plano = (pw: number, ph: number, m: MeshLambertMaterial, x: number, y: number, z: number, rx = 0, ry = 0) => {
    const p = new Mesh(new PlaneGeometry(pw, ph), m);
    p.position.set(x, y, z);
    p.rotation.set(rx, ry, 0);
    g.add(p);
  };
  plano(w, 2.85, parede, x0, 1.45, fundo);
  plano(prof, 2.85, parede, x0 - w / 2, 1.45, (frente + fundo) / 2, 0, Math.PI / 2);
  plano(prof, 2.85, parede, x0 + w / 2, 1.45, (frente + fundo) / 2, 0, -Math.PI / 2);
  plano(w, prof, chao, x0, 0.015, (frente + fundo) / 2, -Math.PI / 2);
  const meio = (frente + fundo) / 2;
  for (const x of [-1.75, -0.15, 1.45]) por("int_mercado_prateleira_01", x, fundo + 0.5);
  por("int_mercado_prateleira_01", -w / 2 + 0.5, meio - 0.1, Math.PI / 2);
  por("int_loja_balcao_02", 1.15, meio - 0.75, 0);
  por("int_ferragem_caixa_01", -1.15, meio - 1.1, 0.3, 0.02, 0.8);
  // lâmpadas do teto
  const brilho = new SpriteMaterial({ map: glow, color: raw(0xffc27a), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  for (const [x, z] of [[-1.3, meio + 0.4], [0.9, meio - 0.3], [-0.2, fundo + 1.3]]) {
    const sp = new Sprite(brilho);
    sp.scale.setScalar(1.5);
    sp.position.set(x0 + x, 2.55, z);
    g.add(sp);
  }
  g.visible = false;
  scene.add(g);
  return {
    dono: { x: x0 + 0.95, z: meio - 1.45 },
    cliente: { x: x0 - 0.3, z: meio - 0.2 },
    set: (nivel: number, aberto: boolean) => {
      g.visible = aberto;
      if (!aberto) return;
      for (const m of mats) m.emissiveIntensity = 0.08 + nivel * 0.5;
      parede.emissiveIntensity = 0.04 + nivel * 0.26;
      chao.emissiveIntensity = 0.04 + nivel * 0.3;
      brilho.opacity = nivel * 0.75;
    },
  };
}
