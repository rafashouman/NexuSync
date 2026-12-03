// Rua Acesa: a cena 3D da home. Uma quadra com sete fachadas (seis comércios do bairro + a do visitante) num bairro de
// sobrados, com rua, carros, praça, torres e outdoors, montada com os pacotes do Blender (street-kit.ts, ambiente.ts).
// A câmera segue a história por seção (cameraKeys.ts); passar o mouse numa loja acende a vitrine e mostra quem é.
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  FogExp2,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  QuadraticBezierCurve3,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { ajustarCamera, cameraKeys, DEFAULT_KEY, LAST, METHOD, methodKey, mixKey, moverRua, type CameraKey, type Vec3 } from "./cameraKeys";
import { FOCUS_EVENT, LIGHT_EVENT, PULSE_EVENT } from "../events";
import { methodProgress } from "../journey";
import { CAPITULOS, enfileirar } from "./nomes";
import { montarChao, montarHome, type Ambiente } from "./ambiente";
import { AMBER, iluminar, loadKit, montarCena, placeShop, radialTexture, raw, SIGNAL, type CenaViva, type Kit, type Shop } from "./street-kit";
import { FRONT, GAP, LOTS, SOLUTION_OF, SPECS, WIDTH } from "./street-layout";

export type WorldRefs = {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  veilS: HTMLElement;
  veilF: HTMLElement;
  tagRival: HTMLElement;
  tagYou: HTMLElement;
  tagYouTxt: HTMLElement;
  /** Rótulo da loja sob o mouse (ou tocada): é um link para a solução. */
  tagShop: HTMLAnchorElement;
  tagShopTxt: HTMLElement;
  navigate: (href: string) => void;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const NUMERIC_KEYS = ["shift", "shiftY", "city", "rival", "you", "beam", "scan", "grow", "veilS", "veilF", "tagR", "tagY"] as const;
/** Em que ponto do "city" cada loja do bairro acende (as primeiras já no começo; todas no crescimento). */
const LIGHTS_AT: Record<string, number> = { lancheria: 0.12, emporio: 0.3, salao: 0.42, ferragem: 0.5, moda: 0.6 };
const INTERACTIVE = "a,button,input,select,textarea,form,label,dialog,summary,h1,h2,h3,p,li,[data-rua-search]";

const you0 = LOTS.find((l) => l.role === "you")!;
const riv0 = LOTS.find((l) => l.role === "rival")!;
export function createWorld(refs: WorldRefs): (() => void) | null {
  const { root, canvas, veilS, veilF, tagRival, tagYou, tagYouTxt, tagShop, tagShopTxt, navigate } = refs;
  // antes do kit carregar, efeitos e etiquetas usam as medidas do layout; depois, as das fachadas
  const YOU = { x: you0.left + you0.width / 2, z: FRONT - 2.75, h: 3.1, w: you0.width, d: 5.5 };
  const RIVAL = { x: riv0.left + riv0.width / 2, z: FRONT - 2.65, h: 3.0 };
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
  let W = window.innerWidth;
  let H = window.innerHeight;
  let disposed = false;
  let raf = 0;
  const cleanups: (() => void)[] = [];
  const textures: Texture[] = [];
  let kit: Kit | null = null;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5));
  renderer.setSize(W, H, false);
  renderer.localClippingEnabled = true;
  // a rua entra quando o kit chega, sem mostrar o chão vazio antes
  canvas.style.transition = "opacity 1.1s ease";
  canvas.style.opacity = "0";

  const scene = new Scene();
  const NIGHT = raw(0x060a14);
  scene.background = NIGHT;
  scene.fog = new FogExp2(NIGHT, mobile ? 0.019 : 0.014);
  const camera = new PerspectiveCamera(36, W / H, 0.1, 300);
  const DARK = new Color("#0A1120");
  const glow = radialTexture();
  textures.push(glow);
  const family = getComputedStyle(root).getPropertyValue("--font-rua-display").trim() || "system-ui, sans-serif";

  // ---------- luz, chão, rua ----------
  iluminar(scene);
  montarChao(scene, textures);

  // ---------- busca: feixes e pinos (azul-sinal = ser encontrado), diagnóstico ----------
  const beamMat = () =>
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      uniforms: { uColor: { value: raw(0x5b97ff) }, uI: { value: 0 }, uT: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "uniform vec3 uColor; uniform float uI; uniform float uT; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 3.0) * uI; a *= 0.72 + 0.28 * sin(uT * 3.0 - vUv.y * 22.0); gl_FragColor = vec4(uColor, a * 0.42); }",
    });
  const beamGeo = new CylinderGeometry(0.16, 0.5, 14, 24, 1, true);
  beamGeo.translate(0, 7, 0);
  const pinMat = new MeshLambertMaterial({ color: raw(0x5b97ff), emissive: raw(0x5b97ff), emissiveIntensity: 0.9 });
  const pinHalo = new SpriteMaterial({ map: glow, color: raw(0x5b97ff), transparent: true, opacity: 0.7, blending: AdditiveBlending, depthWrite: false });
  const makePin = () => {
    const g = new Group();
    const head = new Mesh(new SphereGeometry(0.7, 24, 16), pinMat);
    head.position.y = 1.5;
    const tip = new Mesh(new ConeGeometry(0.6, 1.4, 24), pinMat);
    tip.rotation.x = Math.PI;
    tip.position.y = 0.55;
    const halo = new Sprite(pinHalo);
    halo.scale.set(2.6, 2.6, 1);
    halo.position.y = 1.4;
    g.add(head, tip, halo);
    return g;
  };
  const PIN = 0.5;
  const rBeam = new Mesh(beamGeo, beamMat());
  const rPin = makePin();
  rPin.scale.setScalar(PIN);
  const yBeam = new Mesh(beamGeo, beamMat());
  const yPin = makePin();
  yPin.scale.setScalar(0.001);
  scene.add(rBeam, rPin, yBeam, yPin);
  // altura do feixe e x/z do pino: sobre o telhado, ou no ponto_pino da fachada
  const roofY = { you: YOU.h + 0.5, rival: RIVAL.h + 1.2 };
  const pinXZ = { you: [YOU.x, YOU.z], rival: [RIVAL.x, RIVAL.z] };
  const placeEffects = () => {
    rBeam.position.set(pinXZ.rival[0], roofY.rival, pinXZ.rival[1]);
    yBeam.position.set(pinXZ.you[0], roofY.you, pinXZ.you[1]);
  };
  placeEffects();

  // diagnóstico: contorno que sobe pela loja do visitante, anel no chão e um arco até o concorrente
  const clip = new Plane(new Vector3(0, -1, 0), 0);
  const edges = new LineSegments(new BufferGeometry(), new LineBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0, clippingPlanes: [clip] }));
  const ring = new LineSegments(new BufferGeometry(), new LineBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0 }));
  ring.rotation.x = -Math.PI / 2;
  const arc = new Line(new BufferGeometry(), new LineDashedMaterial({ color: SIGNAL, dashSize: 0.4, gapSize: 0.3, transparent: true, opacity: 0 }));
  scene.add(edges, ring, arc);
  /** Molda o diagnóstico na loja do visitante (de novo quando as medidas reais chegam). */
  const shapeDiag = () => {
    const box = new BoxGeometry(YOU.w + 0.25, YOU.h + 0.25, YOU.d + 0.25);
    box.translate(0, (YOU.h + 0.25) / 2, 0);
    const floor = new PlaneGeometry(YOU.w + 1, YOU.d + 1);
    edges.geometry.dispose();
    ring.geometry.dispose();
    arc.geometry.dispose();
    edges.geometry = new EdgesGeometry(box);
    ring.geometry = new EdgesGeometry(floor);
    box.dispose();
    floor.dispose();
    edges.position.set(YOU.x, 0, YOU.z);
    ring.position.set(YOU.x, 0, YOU.z);
    const curve = new QuadraticBezierCurve3(new Vector3(YOU.x, YOU.h + 0.3, YOU.z), new Vector3((YOU.x + RIVAL.x) / 2, 7, YOU.z + 1), new Vector3(RIVAL.x, RIVAL.h + 0.3, RIVAL.z));
    arc.geometry = new BufferGeometry().setFromPoints(curve.getPoints(40));
    arc.computeLineDistances();
  };
  shapeDiag();

  // ---------- o kit: lojas, calçada, fundo, praça ----------
  let shops: Shop[] = [];
  let you: Shop | null = null;
  let rival: Shop | null = null;
  let hits: Mesh[] = [];
  const bgMats = new Set<MeshLambertMaterial>();
  const lampGlows: { sprite: Sprite; pool: Mesh }[] = [];
  let screen: ShaderMaterial | null = null;
  let viva: CenaViva | null = null;
  let ambiente: Ambiente | null = null;

  const buildStreet = (k: Kit) => {
    kit = k;
    textures.push(...k.textures);
    // lojas lado a lado, medidas pela fachada real; ponto_lote_<segmento> (pacote da home) põe uma loja onde ele estiver
    const widths = SPECS.map((s) => {
      const name = k.find(...s.fachada);
      const real = name ? k.size(name).x : WIDTH[s.id];
      // cornija e toldo passam um pouco da parede; só uma fachada de outro tamanho muda a largura do lote
      return Math.abs(real - WIDTH[s.id]) < 0.4 ? WIDTH[s.id] : real;
    });
    const lefts = enfileirar(widths, GAP);
    shops = SPECS.map((s, i) => {
      const lote = k.pontos.get(`lote_${s.id}`);
      return placeShop(scene, k, s, lote ? { cx: lote.pos.x, front: lote.pos.z } : { left: lefts[i], front: FRONT }, family, textures);
    });
    you = shops.find((s) => s.spec.role === "you") ?? null;
    rival = shops.find((s) => s.spec.role === "rival") ?? null;
    if (you) {
      Object.assign(YOU, { x: you.cx, z: you.cz, h: you.h, w: you.w, d: you.d });
      roofY.you = you.pino.y - 0.3;
      pinXZ.you = [you.pino.x, you.pino.z];
    }
    if (rival) {
      Object.assign(RIVAL, { x: rival.cx, z: rival.cz, h: rival.h });
      roofY.rival = rival.pino.y - 0.3;
      pinXZ.rival = [rival.pino.x, rival.pino.z];
    }
    placeEffects();
    shapeDiag();
    hits = shops.map((s) => s.hit);
    // câmeras: seguem a loja do visitante; ponto_camera_<capítulo> e ponto_alvo_<capítulo> ajustam no Blender
    moverRua(YOU.x);
    const at = (name: string) => k.pontos.get(name)?.pos.toArray() as Vec3 | undefined;
    CAPITULOS.forEach((cap, i) => ajustarCamera(i, at(`camera_${cap}`), at(`alvo_${cap}`)));
    first = true;

    // telão (motion): o painel da fachada do empório, ou __tela da cena do Blender
    screen = new ShaderMaterial({
      uniforms: { uI: { value: 0 }, uT: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float uI; uniform float uT; varying vec2 vUv;
        void main(){
          vec3 navy = vec3(0.02,0.04,0.1); vec3 blue = vec3(0.12,0.3,1.0); vec3 amber = vec3(1.0,0.55,0.12);
          float band = smoothstep(0.35, 0.5, fract(vUv.x * 2.0 - uT * 0.35 + vUv.y * 0.6));
          float card = step(0.18, vUv.y) * step(vUv.y, 0.82) * step(0.12, fract(vUv.x * 3.0 + uT * 0.25)) * step(fract(vUv.x * 3.0 + uT * 0.25), 0.82);
          vec3 c = mix(navy, mix(blue, amber, band), 0.35 + 0.65 * card);
          float edge = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x) * smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
          gl_FragColor = vec4(mix(navy * 1.6 + 0.02 * band, c, uI) * edge, 1.0);
        }`,
    });

    // a rua em volta: a cena montada no Blender (pacote da home) ou a montada aqui com as peças dos pacotes
    viva = montarCena(scene, k, glow);
    if (viva) {
      lampGlows.push(...viva.lamps);
      viva.bg.forEach((m) => bgMats.add(m));
      viva.telas.forEach((m) => { m.material = screen!; });
    } else {
      const loja = (id: string) => shops.find((s) => s.spec.id === id);
      const bordas = shops.map((s) => [s.cx - s.w / 2, s.cx + s.w / 2]);
      ambiente = montarHome(scene, k, {
        glow, family, textures, mobile, reduce,
        x0: Math.min(...bordas.map((b) => b[0])),
        x1: Math.max(...bordas.map((b) => b[1])),
        topoDe: (id) => { const s = loja(id); return s ? { x: s.cx, y: s.top } : null; },
        xDe: (id) => loja(id)?.cx ?? 0,
      });
      lampGlows.push(...ambiente.lamps);
      ambiente.janelas.forEach((m) => bgMats.add(m));
      const emporio = loja("emporio");
      if (emporio) {
        const tv = new Mesh(new PlaneGeometry(3, 1.6), screen);
        tv.position.set(emporio.cx, 5, emporio.cz + emporio.d / 2 + 0.06);
        scene.add(tv);
      }
    }
    for (const s of shops) s.andares.forEach((m) => bgMats.add(m));
    canvas.style.opacity = "1";
    lastInput = performance.now();
  };

  // ---------- história: rolagem → câmera ----------
  const secs = Array.from(root.querySelectorAll<HTMLElement>("[data-key]"));
  const track = root.querySelector<HTMLElement>("#rua-track");
  const methodSticky = root.querySelector<HTMLElement>("#rua-method-stick");
  let marks: { s: number; e: number }[] = [];
  let methodP = 0;
  const measure = () => {
    const vh = window.innerHeight;
    marks = secs.map((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const s = top - vh * 0.3;
      let e = top + el.offsetHeight - vh * 0.7;
      if (e < s) e = s;
      return { s, e };
    });
  };
  const stateAt = (y: number) => {
    if (!marks.length || y <= marks[0].s) return { i: 0, t: 0 };
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i];
      if (y < m.s) {
        const pv = marks[i - 1];
        return { i: i - 1, t: smooth(clamp((y - pv.e) / Math.max(1, m.s - pv.e))) };
      }
      if (y <= m.e) return { i, t: 0 };
    }
    return { i: marks.length - 1, t: 0 };
  };
  const keyAt = (i: number) => (i === METHOD ? methodKey(methodP) : cameraKeys[i] ?? DEFAULT_KEY);

  // ---------- entrada ----------
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, ndc: new Vector2(), has: false, moved: false };
  const drag = { on: false, yaw: 0, lx: 0 };
  let pulse = 0;
  let lastInput = 0;
  let lightTarget = 0;
  let light = 0;
  let focusId = document.documentElement.dataset.ruaFocus ?? "";
  let focus = 0;
  let pinned: Shop | null = null; // loja tocada (telas de toque)
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    mouse.ndc.set(mouse.x, -mouse.y);
    mouse.has = true;
    mouse.moved = true;
    lastInput = performance.now();
    if (drag.on) { drag.yaw = clamp(drag.yaw + (e.clientX - drag.lx) * 0.006, -1.2, 1.2); drag.lx = e.clientX; }
  };
  const grabs = Array.from(root.querySelectorAll<HTMLElement>("[data-rua-grab]"));
  let downAt: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    downAt = { x: e.clientX, y: e.clientY };
    const target = e.target as Element;
    if (!fine || e.button !== 0 || target.closest(INTERACTIVE)) return;
    drag.on = true;
    drag.lx = e.clientX;
  };
  const pick = (clientX: number, clientY: number) => {
    if (!hits.length) return null;
    ray.setFromCamera(new Vector2((clientX / W) * 2 - 1, -(clientY / H) * 2 + 1), camera);
    const hit = ray.intersectObjects(hits, false)[0];
    return hit ? (hit.object.userData.shop as Shop) : null;
  };
  const onUp = (e: PointerEvent) => {
    const wasDrag = drag.on && downAt && Math.abs(e.clientX - downAt.x) > 6;
    drag.on = false;
    const target = e.target as Element;
    if (wasDrag || !downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8 || target.closest(INTERACTIVE) || target.closest("[data-rua-shoptag]")) { downAt = null; return; }
    downAt = null;
    const shop = pick(e.clientX, e.clientY);
    if (!shop) { pinned = null; return; }
    // mouse: clicar na loja abre a solução; toque: o primeiro toque mostra o rótulo (que é um link)
    if (e.pointerType === "mouse" && shop.spec.href) navigate(shop.spec.href);
    else pinned = shop;
    lastInput = performance.now();
  };
  const onPulse = () => { pulse = 1; };
  const onLight = (e: Event) => { lightTarget = (e as CustomEvent<number>).detail ? 1 : 0; lastInput = performance.now(); };
  const onFocus = (e: Event) => { focusId = String((e as CustomEvent<string>).detail ?? ""); lastInput = performance.now(); };
  const onResize = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    measure();
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp);
  window.addEventListener(PULSE_EVENT, onPulse);
  window.addEventListener(LIGHT_EVENT, onLight);
  window.addEventListener(FOCUS_EVENT, onFocus);
  window.addEventListener("resize", onResize);
  const ro = new ResizeObserver(() => measure());
  ro.observe(root);
  cleanups.push(() => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener(PULSE_EVENT, onPulse);
    window.removeEventListener(LIGHT_EVENT, onLight);
    window.removeEventListener(FOCUS_EVENT, onFocus);
    window.removeEventListener("resize", onResize);
    ro.disconnect();
    root.style.cursor = "";
  });
  document.fonts?.ready.then(() => { if (!disposed) measure(); });
  measure();
  void grabs;

  // ---------- quadro a quadro ----------
  const cur: CameraKey = { ...cameraKeys[0], pos: [...cameraKeys[0].pos], tgt: [...cameraKeys[0].tgt] };
  const ray = new Raycaster();
  const v = new Vector3();
  const tgtV = new Vector3();
  const off = new Vector3();
  const UP = new Vector3(0, 1, 0);
  let first = true;
  let lastRender = 0;
  let lastScroll = -1;
  let hovered: Shop | null = null;
  let youLabelOn: boolean | null = null;
  let shopTagFor: Shop | null = null;

  const setOp = (el: HTMLElement, value: number) => {
    const s = value.toFixed(3);
    if (el.dataset.op !== s) { el.dataset.op = s; el.style.opacity = s; }
  };
  const placeTag = (el: HTMLElement, x: number, y: number, z: number, vis: number) => {
    v.set(x, y, z).project(camera);
    const sx = (v.x * 0.5 + 0.5) * W;
    const sy = (-v.y * 0.5 + 0.5) * H;
    const ok = v.z < 1 && vis > 0.02 && sx > 40 && sx < W - 40 && sy > 70 && sy < H - 20;
    setOp(el, ok ? vis : 0);
    if (ok) el.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
    return ok;
  };
  const keyDistance = (K: CameraKey) => {
    let d = 0;
    for (let j = 0; j < 3; j++) d += Math.abs(cur.pos[j] - K.pos[j]) + Math.abs(cur.tgt[j] - K.tgt[j]);
    for (const k of NUMERIC_KEYS) d += Math.abs(cur[k] - K[k]) * 4;
    return d;
  };

  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const now = ms / 1000;

    if (track) {
      const r = track.getBoundingClientRect();
      methodP = methodProgress(r.top, r.height, window.innerHeight,
        track.dataset.scroll === "true" ? methodSticky?.offsetHeight : undefined, Number(track.dataset.inset ?? 0));
    }
    const scrolled = window.scrollY !== lastScroll;
    lastScroll = window.scrollY;
    const st = stateAt(window.scrollY);
    const A = keyAt(st.i);
    let K = st.t > 0 && st.i < LAST ? mixKey(A, st.i + 1 === METHOD ? methodKey(0) : keyAt(st.i + 1), st.t) : A;
    // Só em desenvolvimento: window.__ruaKey = { pos: [...], tgt: [...] } força um enquadramento para calibrar a câmera.
    if (process.env.NODE_ENV !== "production") {
      const force = (window as unknown as { __ruaKey?: Partial<CameraKey> }).__ruaKey;
      if (force) K = { ...K, ...force };
    }
    // convite final: a fachada do visitante acende (porta sobe) quando ele chega ao botão
    light = lerp(light, st.i === LAST ? lightTarget : 0, 0.06);
    if (light > 0.001) K = { ...K, grow: Math.max(K.grow, light), you: Math.max(K.you, light), beam: Math.max(K.beam, light), city: Math.max(K.city, 0.45 + light * 0.25) };
    // soluções: o formato escolhido no recibo acende as lojas daquele tipo
    focus = lerp(focus, st.i === 2 && st.t < 0.5 && focusId ? 1 : 0, 0.08);

    const busy = first || scrolled || drag.on || Math.abs(drag.yaw) > 0.002 || pulse > 0.02 || light > 0.001 && light < 0.999 ||
      performance.now() - lastInput < 600 || keyDistance(K) > 0.02 || shops.some((s) => s.hover > 0.01 && s.hover < 0.99);
    const interval = busy ? (mobile ? 1 / 30 : 0) : (mobile ? 1 / 15 : 1 / 30);
    if (!first && now - lastRender < interval - 0.002) return;
    const dt = Math.min(0.1, lastRender ? now - lastRender : 0.016);
    lastRender = now;

    const k = first ? 1 : 1 - Math.exp(-dt * 4.2);
    first = false;
    cur.pos = cur.pos.map((p, j) => lerp(p, K.pos[j], k)) as CameraKey["pos"];
    cur.tgt = cur.tgt.map((p, j) => lerp(p, K.tgt[j], k)) as CameraKey["tgt"];
    for (const key of NUMERIC_KEYS) cur[key] = lerp(cur[key], K[key], k);
    pulse *= Math.exp(-dt * 1.4);

    const isN = narrow();
    const edgeKey = (st.i === 0 ? 1 - st.t : 0) + (st.i === LAST ? 1 : st.i === LAST - 1 ? st.t : 0);

    // câmera
    tgtV.set(...cur.tgt);
    off.set(...cur.pos).sub(tgtV);
    if (isN) off.multiplyScalar(1.35);
    if (!drag.on) drag.yaw *= Math.exp(-dt * 0.9);
    mouse.sx = lerp(mouse.sx, fine && !reduce ? mouse.x : 0, 1 - Math.exp(-dt * 3));
    mouse.sy = lerp(mouse.sy, fine && !reduce ? mouse.y : 0, 1 - Math.exp(-dt * 3));
    const idle = reduce ? 0 : Math.sin(now * 0.17) * 0.06 * edgeKey;
    off.applyAxisAngle(UP, mouse.sx * 0.1 + drag.yaw * edgeKey + idle);
    camera.position.copy(tgtV).add(off);
    camera.position.y = Math.max(0.6, camera.position.y - mouse.sy * 0.6);
    camera.lookAt(tgtV);
    camera.setViewOffset(W, H, isN ? 0 : -cur.shift * W, isN ? -0.1 * H * edgeKey : -cur.shiftY * H, W, H);

    // mouse sobre uma loja: ela acende e mostra quem é (raio só depois que o ponteiro mexe)
    if (fine && mouse.has && mouse.moved && hits.length) {
      mouse.moved = false;
      ray.setFromCamera(mouse.ndc, camera);
      const hit = ray.intersectObjects(hits, false)[0];
      hovered = hit ? (hit.object.userData.shop as Shop) : null;
      root.style.cursor = hovered?.spec.href ? "pointer" : "";
    }

    const city = cur.city;
    for (const s of shops) {
      const target = s === hovered || s === pinned ? 1 : 0;
      if (s.hover !== target) s.hover = Math.abs(s.hover - target) < 0.005 ? target : lerp(s.hover, target, 1 - Math.exp(-dt * 8));
      let level: number;
      if (s === you) {
        const dorHold = st.i === 1 && st.t === 0;
        const flick = dorHold && !reduce && Math.sin(now * 2.3) > 0.93 && Math.random() < 0.45 ? 0.25 : 0;
        level = Math.max(cur.you, flick, s.hover * 0.5);
        s.shutter?.(cur.grow);
      } else if (s === rival) {
        level = clamp(cur.rival * 0.85 + pulse * 0.4 + 0.15);
      } else {
        const at = LIGHTS_AT[s.spec.id] ?? 0.5;
        level = Math.max(clamp((city - at) * 3), s.hover * 0.95, SOLUTION_OF[s.spec.id] === focusId ? focus : 0);
      }
      if (Math.abs(level - s.level) > 0.002) {
        s.level = level;
        s.paint(level);
      }
    }
    for (const m of bgMats) m.emissiveIntensity = 0.08 + city * 0.34;
    for (const s of shops) if (s.topo && !reduce) s.topo.rotation.y = now * 0.4;
    for (const { sprite, pool } of lampGlows) {
      (sprite.material as SpriteMaterial).opacity = 0.35 + city * 0.3;
      (pool.material as MeshBasicMaterial).opacity = 0.2 + city * 0.2;
    }
    const growth = smooth(clamp((city - 0.7) / 0.25));
    if (ambiente) {
      ambiente.andar(now);
      // os anúncios ficam na penumbra e acendem no capítulo do crescimento; o recado acende em âmbar
      for (const m of ambiente.outdoors) {
        if (m.userData.recado) m.color.copy(DARK).lerp(AMBER, 0.12 + growth * 0.88);
        else m.color.setScalar(0.16 + city * 0.1 + growth * 0.7);
      }
    }
    if (screen) { screen.uniforms.uI.value = growth; screen.uniforms.uT.value = now; }
    if (viva) {
      for (const m of viva.luzes) m.emissiveIntensity = 0.55 + city * 0.35;
      for (const m of viva.cres) m.emissiveIntensity = growth * 0.9;
    }

    // a loja do visitante: diagnóstico, feixe e pino
    clip.constant = cur.scan * (YOU.h + 0.25) + 0.001;
    (edges.material as LineBasicMaterial).opacity = cur.scan > 0.002 ? 0.95 * (1 - cur.you * 0.7) : 0;
    edges.visible = cur.scan > 0.002;
    const ringMat = ring.material as LineBasicMaterial;
    ringMat.opacity = lerp(ringMat.opacity, cur.scan > 0.01 && cur.scan < 0.99 ? 1 : 0, 0.2);
    ring.visible = ringMat.opacity > 0.01;
    ring.position.y = cur.scan * YOU.h;
    const arcOp = Math.sin(Math.PI * clamp(cur.scan)) * 0.9;
    (arc.material as LineDashedMaterial).opacity = arcOp;
    arc.visible = arcOp > 0.01;
    const bt = cur.beam;
    const back1 = 1.70158;
    const eb = bt <= 0 ? 0 : 1 + (back1 + 1) * Math.pow(bt - 1, 3) + back1 * Math.pow(bt - 1, 2);
    yPin.visible = eb > 0.01;
    yPin.scale.setScalar(Math.max(0.001, eb * PIN));
    yPin.position.set(pinXZ.you[0], roofY.you + 0.3 + Math.sin(now * 2) * 0.15, pinXZ.you[1]);
    yPin.rotation.y = now * 0.8;
    yBeam.visible = bt > 0.01;
    (yBeam.material as ShaderMaterial).uniforms.uI.value = bt;
    (yBeam.material as ShaderMaterial).uniforms.uT.value = now;
    (rBeam.material as ShaderMaterial).uniforms.uI.value = clamp(cur.rival * 0.85 + pulse * 0.6);
    (rBeam.material as ShaderMaterial).uniforms.uT.value = now;
    rPin.position.set(pinXZ.rival[0], roofY.rival + 0.3 + Math.sin(now * 2 + 1) * 0.15, pinXZ.rival[1]);
    rPin.rotation.y = now * 0.8;
    rPin.scale.setScalar(PIN * (1 + pulse * 0.35));

    // véus e etiquetas
    setOp(veilS, isN ? 0 : cur.veilS);
    setOp(veilF, isN ? Math.max(cur.veilS, cur.veilF) * 0.82 : cur.veilF);
    // no celular o texto ocupa a tela toda: as etiquetas ficariam em cima dele
    placeTag(tagRival, pinXZ.rival[0], roofY.rival + 2.4, pinXZ.rival[1], isN ? 0 : cur.tagR);
    const youOn = cur.beam > 0.5;
    if (youOn !== youLabelOn) {
      youLabelOn = youOn;
      tagYouTxt.textContent = youOn ? "Aberto · seu negócio" : "Fechado · seu negócio";
      tagYou.dataset.on = String(youOn);
    }
    placeTag(tagYou, pinXZ.you[0], roofY.you + (youOn ? 2.4 : 0.9), pinXZ.you[1], isN ? 0 : cur.tagY);
    // rótulo da loja sob o mouse (ou tocada): some fora dos capítulos com a rua à vista
    const tagged = pinned ?? hovered;
    if (tagged !== shopTagFor) {
      shopTagFor = tagged;
      if (tagged) {
        tagShopTxt.textContent = `${tagged.spec.label} · ${tagged.spec.solution ?? ""}`;
        tagShop.href = tagged.spec.href ?? "#";
      }
      tagShop.dataset.on = String(Boolean(tagged));
    }
    if (tagged) {
      const shown = placeTag(tagShop, tagged.cx, tagged.h + (tagged.spec.topo ? 2 : 0.9), tagged.face, 1);
      tagShop.style.pointerEvents = shown ? "auto" : "none";
    } else {
      setOp(tagShop, 0);
      tagShop.style.pointerEvents = "none";
    }

    renderer.render(scene, camera);
  };

  // carrega o kit depois dos primeiros quadros; sem o kit, a rua fica só com o chão e os efeitos
  camera.position.set(...cameraKeys[0].pos);
  camera.lookAt(...cameraKeys[0].tgt);
  raf = requestAnimationFrame(frame);
  loadKit("home")
    .then((k) => { if (!disposed) buildStreet(k); else k.dispose(); })
    .catch((err) => {
      console.warn("[rua] kit não carregou", err);
      canvas.style.opacity = "1";
    });

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    cleanups.forEach((fn) => fn());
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
