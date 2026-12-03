// A gente da Rua Acesa, em pins: quem passa, quem procura, quem compra e o dono na porta. Sem personagem animado:
// o pino é 2D (sempre de frente para a câmera), anda aos saltinhos, se inclina, para diante da vitrine acesa, entra
// e sai de âmbar, com a sacola. Cinza = quem passa; azul-sinal = cliente procurando; âmbar = comprou / dono atendendo.
import {
  CanvasTexture,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  type Scene,
  type Texture,
} from "three";
import { desenharIcone, type Icone } from "./icones";
import type { Shop } from "./street-kit";

export type Papel = "passa" | "cliente" | "comprou" | "dono" | "equipe";
const TONS: Record<Papel, [string, string, string]> = {
  passa: ["#b9c4dd", "#8e9bbd", "#66748f"],
  cliente: ["#86b4ff", "#4f8dff", "#2f6bea"],
  comprou: ["#ffd48f", "#ffb547", "#e8922a"],
  dono: ["#ffd48f", "#ffb547", "#d9821f"],
  equipe: ["#ffffff", "#e9edf8", "#b9c4dd"],
};

const W = 128;
const H = 172;
/** Pino com o rosto (disco claro) e o ícone de quem é. */
function rosto(papel: Papel, icone: Icone) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const r = 56;
  const cx = W / 2;
  const cy = 62;
  const [a, b, d] = TONS[papel];
  g.beginPath();
  g.moveTo(cx, H - 6);
  g.bezierCurveTo(cx - 8, 138, cx - r, 112, cx - r, cy);
  g.arc(cx, cy, r, Math.PI, 0, false);
  g.bezierCurveTo(cx + r, 112, cx + 8, 138, cx, H - 6);
  g.closePath();
  const gr = g.createLinearGradient(0, 6, 0, H);
  gr.addColorStop(0, a);
  gr.addColorStop(0.55, b);
  gr.addColorStop(1, d);
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = 4;
  g.lineJoin = "round";
  g.strokeStyle = "rgba(255,255,255,.9)";
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, 39, 0, Math.PI * 2);
  g.fillStyle = papel === "passa" ? "#dfe5f2" : "#ffffff";
  g.fill();
  desenharIcone(g, icone, cx - 25, cy - 25, 50, "#111a30");
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export type Pino = {
  g: Group;
  /** Quem é e o que leva no rosto. */
  ser: (papel: Papel, icone: Icone) => void;
  /** Onde está (x, z), tamanho (0 some) e velocidade em x (inclina e dá os saltinhos). */
  por: (x: number, z: number, escala: number, vx: number, t: number, extra?: { treme?: number; piso?: number }) => void;
  /** Altura do topo do pino (para etiquetas). */
  readonly topo: number;
};

/** Um quadro da rota do cliente: em `t` segundos ele está em (x, z). */
export type Passo = { t: number; x: number; z: number; e?: number; papel?: Papel; icone?: Icone; treme?: number; fala?: string };

export function criarGente(scene: Scene, textures: Texture[], opts: { glow: Texture; reduce: boolean; max?: number }) {
  const { glow, reduce } = opts;
  const max = opts.max ?? 24;
  const cache = new Map<string, Texture>();
  const textura = (papel: Papel, icone: Icone) => {
    const k = `${papel}:${icone}`;
    let t = cache.get(k);
    if (!t) { t = rosto(papel, icone); cache.set(k, t); textures.push(t); }
    return t;
  };
  // sombras de todos num desenho só
  const sombras = new InstancedMesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: glow, color: new Color(0, 0, 0), transparent: true, opacity: 0.55, depthWrite: false }), max);
  sombras.frustumCulled = false;
  const deitado = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
  const m4 = new Matrix4();
  const p = new Vector3();
  const s3 = new Vector3();
  let usados = 0;
  for (let i = 0; i < max; i++) sombras.setMatrixAt(i, m4.makeScale(0, 0, 0));
  scene.add(sombras);

  const ALT = 1.3;
  const criar = (papel: Papel, icone: Icone, base = 1): Pino => {
    const id = Math.min(max - 1, usados++);
    const g = new Group();
    const mat = new SpriteMaterial({ map: textura(papel, icone), transparent: true, alphaTest: 0.25, fog: false });
    const sp = new Sprite(mat);
    sp.center.set(0.5, 0.035);
    g.add(sp);
    scene.add(g);
    let fase = (id * 1.7) % 6;
    let antes = -1;
    let agora = `${papel}:${icone}`;
    return {
      g,
      topo: ALT * base,
      ser: (pp, ic) => {
        const k = `${pp}:${ic}`;
        if (k === agora) return;
        agora = k;
        mat.map = textura(pp, ic);
      },
      por: (x, z, escala, vx, t, extra) => {
        const e = escala * base;
        g.visible = e > 0.02;
        const dt = antes < 0 ? 0 : Math.min(0.1, t - antes);
        antes = t;
        const v = Math.min(3, Math.abs(vx));
        fase += dt * (2.2 + v * 4.6);
        // parado: respira; andando: saltinhos com a ponta batendo no chão
        const salto = reduce ? 0 : v > 0.05 ? Math.abs(Math.sin(fase)) * (0.1 + v * 0.06) : Math.abs(Math.sin(fase * 0.55)) * 0.04;
        const amassa = reduce || v <= 0.05 ? 0 : (1 - Math.min(1, salto / 0.06)) * 0.1;
        const treme = reduce ? 0 : (extra?.treme ?? 0) * Math.sin(t * 22) * 0.16;
        const piso = extra?.piso ?? 0;
        g.position.set(x, piso + 0.02 + salto, z);
        sp.scale.set(ALT * (W / H) * e * (1 + amassa), ALT * e * (1 - amassa), 1);
        mat.rotation = reduce ? 0 : clamp(-vx * 0.1, -0.2, 0.2) + (v > 0.05 ? Math.sin(fase) * 0.05 : 0) + treme;
        const alto = 1 - Math.min(0.5, salto * 1.4);
        sombras.setMatrixAt(id, m4.compose(p.set(x, piso + 0.035, z), deitado, s3.set(0.9 * e * alto, 0.6 * e * alto, 1)));
        sombras.instanceMatrix.needsUpdate = true;
      },
    };
  };

  /** Onde fica a porta de uma loja. */
  const porta = (s: Shop) => s.cx + (s.spec.porta ?? 0);

  // ---------- donos: na porta, com o ícone do ramo; aparecem quando a loja acende ----------
  const donos: { pin: Pino; shop: Shop; lado: number; e: number }[] = [];
  const dono = (shop: Shop, icone: Icone, lado = 0.9) => { donos.push({ pin: criar("dono", icone, 0.82), shop, lado, e: 0 }); };

  // ---------- quem passa na calçada ----------
  type Passante = { pin: Pino; x: number; z: number; alvoZ: number; dir: 1 | -1; vel: number; estado: "anda" | "olha" | "entra" | "dentro" | "sai"; desde: number; shop: Shop | null; visto: Shop | null; e: number; sacola: boolean };
  const passantes: Passante[] = [];
  let faixa = { x0: -30, x1: 30 };
  let sorte = 7;
  const acaso = () => { sorte = (sorte * 16807) % 2147483647; return sorte / 2147483647; };
  const FAIXAS = [2.05, 2.3, 1.0, 2.15];
  const povoar = (n: number, x0: number, x1: number) => {
    faixa = { x0, x1 };
    for (let i = 0; i < n; i++) {
      passantes.push({
        pin: criar("passa", "pessoa", 0.86), x: x0 + ((i + 0.5) / n) * (x1 - x0), z: FAIXAS[i % 4], alvoZ: FAIXAS[i % 4], dir: i % 2 ? 1 : -1,
        vel: 0.9 + acaso() * 0.6, estado: "anda", desde: 0, shop: null, visto: null, e: 0, sacola: false,
      });
    }
  };

  // ---------- o cliente: o pin que guia a história ----------
  const guia = criar("cliente", "celular", 1.12);
  const gp = { x: -40, z: 2, e: 0, fala: "" };
  let rotaId = "";
  let rotaT0 = 0;
  let rota: Passo[] = [];

  /** `acesos`: lojas que atraem; `cheia`: 0 a 1, quanta gente na rua. */
  const andar = (t: number, dt: number, acesos: Shop[], cheia: number) => {
    for (const d of donos) {
      const alvo = d.shop.level > 0.55 ? 1 : 0;
      d.e += (alvo - d.e) * (1 - Math.exp(-dt * 7));
      const x = porta(d.shop) + d.lado;
      const pop = reduce ? d.e : d.e * (1 + 0.18 * Math.sin(Math.PI * clamp(d.e)));
      d.pin.por(x, 0.85, pop, 0, t);
    }
    const n = passantes.length * clamp(cheia);
    passantes.forEach((q, i) => {
      const quero = i < n ? 1 : 0;
      const idade = t - q.desde;
      let vx = 0;
      let esc = 1;
      if (reduce) { q.e = quero; q.pin.por(q.x, q.z, q.e, 0, t); return; }
      if (q.estado === "anda") {
        vx = q.vel * q.dir;
        q.x += vx * dt;
        q.z += (q.alvoZ - q.z) * (1 - Math.exp(-dt * 2));
        if (q.x > faixa.x1 || q.x < faixa.x0) { q.x = q.x > faixa.x1 ? faixa.x0 : faixa.x1; q.visto = null; q.sacola = false; q.e = 0; }
        if (!q.sacola) for (const s of acesos) {
          if (s === q.visto || Math.abs(q.x - porta(s)) > 0.12) continue;
          q.visto = s;
          if (acaso() < 0.45 && !passantes.some((o) => o.shop === s)) { q.estado = "olha"; q.desde = t; q.shop = s; }
        }
        q.pin.ser(q.sacola ? "comprou" : cheia > 0.55 ? "cliente" : "passa", q.sacola ? "sacola" : cheia > 0.55 ? "celular" : "pessoa");
      } else if (q.estado === "olha") {
        q.pin.ser("cliente", "coracao");
        if (idade > 0.9) { q.estado = "entra"; q.desde = t; }
      } else if (q.estado === "entra") {
        const k = clamp(idade / 0.9);
        q.z = q.alvoZ + (0.35 - q.alvoZ) * smooth(k);
        esc = 1 - smooth(clamp((k - 0.6) / 0.4));
        vx = 0.4 * q.dir;
        if (k >= 1) { q.estado = "dentro"; q.desde = t; }
      } else if (q.estado === "dentro") {
        esc = 0;
        if (idade > 2.4) { q.estado = "sai"; q.desde = t; q.sacola = true; q.pin.ser("comprou", "sacola"); }
      } else {
        const k = clamp(idade / 0.9);
        q.z = 0.35 + (q.alvoZ - 0.35) * smooth(k);
        esc = smooth(clamp(k / 0.4));
        vx = 0.4 * q.dir;
        if (k >= 1) { q.estado = "anda"; q.shop = null; }
      }
      q.e += (quero - q.e) * (1 - Math.exp(-dt * 4));
      q.pin.por(q.x, q.z, q.e * esc, vx, t);
    });
  };

  /** Põe o cliente numa rota em laço (troca quando `id` muda); sem rota ele some. Devolve o que ele "diz". */
  const guiar = (id: string, passos: Passo[], t: number, dt: number) => {
    if (id !== rotaId) { rotaId = id; rotaT0 = t; rota = passos; }
    if (!rota.length) {
      gp.e += (0 - gp.e) * (1 - Math.exp(-dt * 6));
      guia.por(gp.x, gp.z, gp.e, 0, t);
      gp.fala = "";
      return gp;
    }
    const fim = rota[rota.length - 1].t;
    // sem movimento: o cliente fica parado no último ponto em que aparece
    const agora = reduce ? -1 : fim > 0 ? (t - rotaT0) % fim : 0;
    let i = 0;
    if (reduce) { i = rota.length - 1; while (i > 0 && (rota[i].e ?? 1) < 0.5) i--; } else while (i < rota.length - 2 && rota[i + 1].t <= agora) i++;
    const a = rota[i];
    const b = reduce ? a : rota[Math.min(i + 1, rota.length - 1)];
    const k = reduce || b.t === a.t ? 0 : clamp((agora - a.t) / (b.t - a.t));
    const x = a.x + (b.x - a.x) * k;
    const z = a.z + (b.z - a.z) * smooth(k);
    const e = (a.e ?? 1) + ((b.e ?? 1) - (a.e ?? 1)) * smooth(k);
    if (Math.abs(x - gp.x) > 10) { gp.x = x; gp.z = z; gp.e = 0; }
    const antes = gp.x;
    const f = reduce ? 1 : 1 - Math.exp(-dt * 7);
    gp.x += (x - gp.x) * f;
    gp.z += (z - gp.z) * f;
    gp.e += (e - gp.e) * (1 - Math.exp(-dt * 9));
    guia.ser(a.papel ?? "cliente", a.icone ?? "celular");
    guia.por(gp.x, gp.z, gp.e, dt > 0 ? (gp.x - antes) / dt : 0, t, { treme: a.treme });
    gp.fala = a.fala ?? "";
    return gp;
  };

  return { criar, dono, povoar, andar, guiar, guia, porta, mexe: () => gp.e > 0.05 || passantes.some((q) => q.e > 0.05) };
}
export type Gente = ReturnType<typeof criarGente>;

/** O cliente passa reto pela loja apagada e entra na acesa. */
export function rotaPassaReto(fechada: number, acesa: number): Passo[] {
  const z = 2.05;
  return [
    { t: 0, x: fechada - 9, z, e: 0 },
    { t: 0.5, x: fechada - 8.2, z, fala: "Cliente procurando" },
    { t: 5, x: fechada, z, icone: "duvida", fala: "Está fechado?" },
    { t: 5.4, x: fechada, z: 1.5, icone: "duvida", treme: 1, fala: "Está fechado?" },
    { t: 7.2, x: fechada, z: 1.5, fala: "Próxima da busca" },
    { t: 10, x: acesa, z: 1.6, icone: "coracao", fala: "Achou o que queria" },
    { t: 10.9, x: acesa, z: 1.5, icone: "coracao" },
    { t: 11.6, x: acesa, z: 0.4, e: 0 },
    { t: 13.4, x: acesa, z: 0.4, e: 0, papel: "comprou", icone: "sacola" },
    { t: 14.2, x: acesa, z: 1.9, papel: "comprou", icone: "sacola", fala: "Comprou do concorrente" },
    { t: 18, x: acesa + 5, z, papel: "comprou", icone: "sacola" },
    { t: 18.6, x: acesa + 5.6, z, e: 0 },
    { t: 19.4, x: fechada - 9, z, e: 0 },
  ];
}

/** O cliente acha a loja acesa, entra e sai com a sacola. */
export function rotaEntra(porta: number, vemDe = -8): Passo[] {
  const z = 2.05;
  return [
    { t: 0, x: porta + vemDe, z, e: 0 },
    { t: 0.5, x: porta + vemDe * 0.9, z, fala: "Cliente procurando" },
    { t: 4.2, x: porta, z, icone: "coracao", fala: "Encontrou você" },
    { t: 5.2, x: porta, z: 1.5, icone: "coracao", fala: "Encontrou você" },
    { t: 6, x: porta, z: 0.4, e: 0 },
    { t: 8, x: porta, z: 0.4, e: 0, papel: "comprou", icone: "sacola" },
    { t: 8.7, x: porta, z: 1.9, papel: "comprou", icone: "sacola", fala: "Pedido feito" },
    { t: 12.4, x: porta - vemDe * 0.7, z, papel: "comprou", icone: "sacola" },
    { t: 13, x: porta - vemDe * 0.75, z, e: 0 },
    { t: 13.6, x: porta + vemDe, z, e: 0 },
  ];
}

/** O cliente espera diante de um ponto. */
export const rotaEspera = (x: number, icone: Icone = "celular", fala = ""): Passo[] => [{ t: 0, x, z: 2.05, icone, fala }, { t: 1, x, z: 2.05, icone, fala }];
