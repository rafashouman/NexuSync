// A Rua Acesa nas páginas internas: a mesma rua da home, com um roteiro por página (roteiros.ts). Cada passo do texto
// ([data-stage-step]) tem um plano de câmera e um estado (lojas acesas, gente, pedidos, anúncios); a rolagem passa de
// um para o outro. Sem passos, é só o topo: a rua acende ao abrir e a câmera acompanha o mouse.
import {
  BufferGeometry,
  Color,
  FogExp2,
  Material,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  SpriteMaterial,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { EMPRESA_KEY, SIGN_EVENT } from "../events";
import { montarChao, montarHome, type Ambiente } from "./ambiente";
import { montarCeu, montarInterior, montarPedidos } from "./efeitos";
import { enfileirar } from "./nomes";
import { criarGente, rotaEntra, rotaPassaReto, type Passo, type Pino } from "./pins";
import { ROTEIROS, type Equipe, type Plano, type RoteiroId } from "./roteiros";
import { AMBER, criarPino, iluminar, loadKit, placeShop, radialTexture, raw, type Kit, type Shop } from "./street-kit";
import { FRONT, GAP, SPECS, WIDTH } from "./street-layout";

export type PalcoRefs = {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  steps: HTMLElement[];
  /** Passo ativo (−1 = topo). */
  onStep: (i: number) => void;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const DARK = new Color("#0A1120");
const NUM = ["shift", "noite", "gente", "pedidos", "anuncios", "dentro", "porta", "pino"] as const;

export function createPalco(refs: PalcoRefs, id: RoteiroId): (() => void) | null {
  const { root, canvas, steps, onStep } = refs;
  const roteiro = ROTEIROS[id];
  const narrow = () => window.innerWidth < 860;
  const mobile = narrow();
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let W = canvas.clientWidth || window.innerWidth;
  let H = canvas.clientHeight || window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5));
  renderer.setSize(W, H, false);

  const scene = new Scene();
  const NIGHT = raw(0x060a14);
  scene.background = NIGHT;
  scene.fog = new FogExp2(NIGHT, mobile ? 0.019 : 0.014);
  const camera = new PerspectiveCamera(36, W / H, 0.1, 300);
  const textures: Texture[] = [];
  const glow = radialTexture();
  textures.push(glow);
  const family = getComputedStyle(root).getPropertyValue("--font-rua-display").trim() || "system-ui, sans-serif";
  const anoitecer = montarCeu(scene, textures, iluminar(scene));
  montarChao(scene, textures);
  const gente = criarGente(scene, textures, { glow, reduce, max: 32 });
  const pin = criarPino(glow, textures);
  pin.scale.setScalar(0.001);
  scene.add(pin);

  let kit: Kit | null = null;
  let shops: Shop[] = [];
  let you: Shop | null = null;
  let ambiente: Ambiente | null = null;
  let pedidos: ((f: number, t: number) => void) | null = null;
  let interior: ReturnType<typeof montarInterior> | null = null;
  let dono: Pino | null = null;
  let cliente: Pino | null = null;
  const equipe: { pin: Pino; e: Equipe }[] = [];
  let born = 0;

  // ---------- rolagem → passo ----------
  let marks: number[] = [];
  const measure = () => {
    const vh = window.innerHeight;
    marks = steps.map((el) => el.getBoundingClientRect().top + window.scrollY - vh * 0.62);
    const last = steps[steps.length - 1];
    if (last) marks.push(last.getBoundingClientRect().bottom + window.scrollY - vh * 0.75);
  };
  const progressAt = (y: number) => {
    if (!marks.length || y <= marks[0]) return 0;
    for (let i = 0; i < marks.length - 1; i++) if (y < marks[i + 1]) return i + (y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]);
    return steps.length;
  };
  /** O plano do momento: cada passo chega na primeira metade e fica parado na segunda. */
  const planoEm = (P: number): Plano => {
    const i = Math.min(roteiro.length - 1, Math.floor(P));
    const A = roteiro[i];
    const B = roteiro[Math.min(roteiro.length - 1, i + 1)];
    const t = smooth(clamp((P - i) / 0.6));
    if (t <= 0 || A === B) return A;
    const lojas: Record<string, number> = {};
    for (const s of SPECS) lojas[s.id] = lerp(A.lojas[s.id] ?? 0, B.lojas[s.id] ?? 0, t);
    const out = { ...(t < 0.5 ? A : B), lojas } as Plano;
    out.pos = A.pos.map((v, j) => lerp(v, B.pos[j], t)) as Plano["pos"];
    out.tgt = A.tgt.map((v, j) => lerp(v, B.tgt[j], t)) as Plano["tgt"];
    for (const k of NUM) out[k] = lerp(A[k] ?? 0, B[k] ?? 0, t);
    if (!A.dentro && !B.dentro) out.pos[1] += Math.sin(Math.PI * t) * 1.5;
    return out;
  };

  const build = (k: Kit) => {
    kit = k;
    textures.push(...k.textures);
    const widths = SPECS.map((s) => {
      const name = k.find(...s.fachada);
      const real = name ? k.size(name).x : WIDTH[s.id];
      return Math.abs(real - WIDTH[s.id]) < 0.4 ? WIDTH[s.id] : real;
    });
    const lefts = enfileirar(widths, GAP);
    shops = SPECS.map((s, i) => placeShop(scene, k, s, { left: lefts[i], front: FRONT }, family, textures));
    you = shops.find((s) => s.spec.role === "you") ?? null;
    const loja = (nome: string) => shops.find((s) => s.spec.id === nome);
    const telhado = (s: Shop) => new Raycaster(new Vector3(s.cx, s.top + 5, s.cz), new Vector3(0, -1, 0)).intersectObject(s.group, true)[0]?.point.y ?? s.top;
    const bordas = shops.map((s) => [s.cx - s.w / 2, s.cx + s.w / 2]);
    ambiente = montarHome(scene, k, {
      glow, family, textures, mobile, reduce,
      x0: Math.min(...bordas.map((b) => b[0])), x1: Math.max(...bordas.map((b) => b[1])),
      topoDe: (n) => { const s = loja(n); return s ? { x: s.cx, y: telhado(s) } : null; },
      xDe: (n) => loja(n)?.cx ?? 0,
    });
    for (const s of shops) {
      s.andares.forEach((m) => ambiente!.janelas.add(m));
      if (s.spec.icone) gente.dono(s, s.spec.icone, s === you ? 1.1 : s.spec.role === "rival" ? 2.45 : 1.3);
    }
    gente.povoar(mobile ? 4 : 9, shops[0].cx - 9, shops[shops.length - 1].cx + 9);
    for (const e of roteiro.flatMap((p) => p.equipe ?? [])) {
      if (!equipe.some((q) => q.e.x === e.x && q.e.icone === e.icone)) equipe.push({ pin: gente.criar(e.papel ?? "equipe", e.icone, 1), e });
    }
    const alvos = [...new Set(roteiro.flatMap((p) => p.alvos ?? []))].map(loja).filter((s): s is Shop => Boolean(s));
    if (alvos.length) pedidos = montarPedidos(scene, glow, alvos.map((s) => ({ x: gente.porta(s), z: s.face - 0.4 })), mobile ? 16 : 30);
    if (you && roteiro.some((p) => p.dentro)) {
      interior = montarInterior(scene, k, you, glow);
      dono = gente.criar("dono", "loja", 0.8);
      cliente = gente.criar("comprou", "sacola", 0.55);
    }
    let nome = "";
    try { nome = sessionStorage.getItem(EMPRESA_KEY) ?? ""; } catch { /* sem armazenamento */ }
    if (nome) you?.letreiro(nome.toUpperCase());
    born = performance.now();
    canvas.dataset.pronto = "true";
    measure();
  };

  // ---------- entrada ----------
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onResize = () => {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    measure();
  };
  const onSign = (e: Event) => you?.letreiro(String((e as CustomEvent<string>).detail ?? "").trim().toUpperCase() || "SEU NEGÓCIO");
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener(SIGN_EVENT, onSign);
  const ro = new ResizeObserver(() => measure());
  ro.observe(document.body);
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" });
  io.observe(root);

  // ---------- quadro ----------
  const cam = { pos: new Vector3(...roteiro[0].pos), tgt: new Vector3(...roteiro[0].tgt), shift: roteiro[0].shift ?? 0 };
  const alvoPos = new Vector3();
  const alvoTgt = new Vector3();
  const off = new Vector3();
  const UP = new Vector3(0, 1, 0);
  let P = progressAt(window.scrollY);
  let last = 0;
  let lastStep = -2;
  let raf = 0;
  let disposed = false;
  let primeira = true;
  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame);
    if (document.hidden || !visible) return;
    const now = ms / 1000;
    const goal = progressAt(window.scrollY);
    const movendo = Math.abs(goal - P) > 0.0005;
    const intervalo = movendo || mouse.x ? (mobile ? 1 / 30 : 0) : mobile ? 1 / 20 : 1 / 40;
    if (!primeira && now - last < intervalo - 0.002) return;
    const dt = Math.min(0.1, last ? now - last : 0.016);
    last = now;
    P = movendo ? lerp(P, goal, reduce ? 1 : 1 - Math.exp(-dt * 5)) : goal;
    const step = P < 0.02 ? -1 : Math.min(steps.length - 1, Math.floor(P));
    if (step !== lastStep) { lastStep = step; onStep(step); }

    const K = planoEm(steps.length ? P : 0);
    const isN = narrow();
    // ao abrir, a rua acende em sequência
    const idade = born ? (performance.now() - born) / 1000 : 0;
    const aceso = (i: number) => (reduce ? 1 : smooth(clamp((idade - 0.4 - i * 0.22) / 0.9)));

    const kk = primeira ? 1 : 1 - Math.exp(-dt * 4.2);
    primeira = false;
    cam.pos.lerp(alvoPos.set(...K.pos), kk);
    cam.tgt.lerp(alvoTgt.set(...K.tgt), kk);
    cam.shift = lerp(cam.shift, K.shift ?? 0, kk);
    mouse.sx = lerp(mouse.sx, fine && !reduce ? mouse.x : 0, 1 - Math.exp(-dt * 3));
    mouse.sy = lerp(mouse.sy, fine && !reduce ? mouse.y : 0, 1 - Math.exp(-dt * 3));
    const dentro = K.dentro ?? 0;
    off.copy(cam.pos).sub(cam.tgt);
    if (isN) off.multiplyScalar(dentro > 0.5 ? 1.1 : steps.length ? 1.35 : 1.7);
    off.applyAxisAngle(UP, (mouse.sx * 0.1 + (reduce ? 0 : Math.sin(now * 0.17) * 0.04)) * (1 - dentro * 0.6));
    camera.position.copy(cam.tgt).add(off);
    camera.position.y = Math.max(0.6, camera.position.y - mouse.sy * 0.5);
    camera.lookAt(cam.tgt);
    // no celular a cena sobe, com o texto embaixo
    camera.setViewOffset(W, H, isN ? 0 : -cam.shift * W, isN ? H * (steps.length ? lerp(0.4, 0.2, clamp(P)) : 0.26) : 0, W, H);

    anoitecer(K.noite ?? 1);
    shops.forEach((s, i) => {
      const alvo = (K.lojas[s.spec.id] ?? 0) * aceso(i);
      const nivel = Math.abs(alvo - s.level) < 0.003 ? alvo : lerp(Math.max(0, s.level), alvo, 1 - Math.exp(-dt * 6));
      if (nivel !== s.level) { s.level = nivel; s.paint(nivel); }
      if (s.topo && !reduce) s.topo.rotation.y = now * 0.4;
    });
    you?.shutter?.(K.porta ?? 0);
    if (ambiente) {
      ambiente.andar(now);
      for (const m of ambiente.janelas) m.emissiveIntensity = 0.16 + (K.anuncios ?? 0) * 0.2;
      for (const { sprite, pool } of ambiente.lamps) {
        (sprite.material as SpriteMaterial).opacity = 0.5;
        (pool.material as MeshBasicMaterial).opacity = 0.3;
      }
      ambiente.outdoors.forEach((m, i) => {
        const g = smooth(clamp((K.anuncios ?? 0) * 7 - i));
        if (m.userData.recado) m.color.copy(DARK).lerp(AMBER, 0.12 + g * 0.88);
        else m.color.setScalar(0.2 + g * 0.7);
      });
    }
    if (shops.length) {
      gente.andar(now, dt, shops.filter((s) => s.level > 0.6 && (s !== you || (K.porta ?? 0) > 0.8)), (K.gente ?? 0.4) * (1 - dentro));
      const g = K.guia;
      const alvo = g && shops.find((s) => s.spec.id === g.loja);
      const rota: [string, Passo[]] = !alvo || dentro > 0.4 ? ["nada", []]
        : g.fecha ? [`passa:${g.loja}`, rotaPassaReto(gente.porta(alvo), gente.porta(shops[shops.length - 1]))]
        : [`entra:${g.loja}`, rotaEntra(gente.porta(alvo), g.de ?? -7)];
      gente.guiar(rota[0], rota[1], now, dt);
      equipe.forEach(({ pin: p, e }, i) => {
        const on = K.equipe?.some((q) => q.x === e.x && q.icone === e.icone) ? 1 : 0;
        const atual = (p.g.userData.e as number | undefined) ?? 0;
        const v = reduce ? on : lerp(atual, on, 1 - Math.exp(-dt * (4 + i * 0.6)));
        p.g.userData.e = v;
        p.por(e.x, e.z ?? 1.7, v * (1 + 0.15 * Math.sin(Math.PI * clamp(v))), 0, now);
      });
      pedidos?.(K.pedidos ?? 0, now);
      if (interior && you) {
        interior.set(Math.max(0, you.level), dentro > 0.01);
        you.vidro(1 - smooth(clamp(dentro * 1.6)) * 0.94);
        dono?.por(interior.dono.x, interior.dono.z, dentro, 0, now);
        cliente?.por(interior.cliente.x, interior.cliente.z, dentro, 0, now);
      }
      if (you) {
        pin.visible = (K.pino ?? 0) > 0.01;
        pin.scale.setScalar(Math.max(0.001, smooth(clamp(K.pino ?? 0)) * 0.5));
        pin.position.set(you.pino.x, you.pino.y + 0.1 + (reduce ? 0 : Math.sin(now * 2) * 0.1), you.pino.z);
      }
    }
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);
  // a rua só aparece montada
  canvas.style.visibility = "hidden";
  loadKit("home")
    .then((k) => { if (disposed) k.dispose(); else { build(k); canvas.style.visibility = ""; } })
    .catch((err) => { console.warn("[rua] palco não carregou", err); });

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", onResize);
    window.removeEventListener(SIGN_EVENT, onSign);
    ro.disconnect();
    io.disconnect();
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    scene.traverse((obj) => {
      const o = obj as Mesh;
      if (o.geometry) geometries.add(o.geometry);
      const m = o.material;
      if (Array.isArray(m)) m.forEach((x) => materials.add(x));
      else if (m) materials.add(m as Material);
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    new Set(textures).forEach((t) => t.dispose());
    kit?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
