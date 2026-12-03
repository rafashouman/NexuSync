// Fachada do segmento no topo das páginas de solução: um trecho da Rua Acesa à noite, com a loja daquele
// tipo no centro. Ao abrir, o letreiro pisca e acende, depois a vitrine e a calçada; o pino de busca aparece.
// A câmera chega perto conforme a página rola e acompanha o mouse. Mesmo kit da home (street-kit.ts).
import {
  AdditiveBlending,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  FogExp2,
  Group,
  Material,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { montarChao, montarTrecho, type Ambiente } from "./ambiente";
import { iluminar, loadKit, montarCena, placeShop, radialTexture, raw, type Kit, type Shop, type ShopSpec } from "./street-kit";
import { SPECS } from "./street-layout";

export type ShopfrontKind = "catalogo" | "cardapio" | "loja-virtual";

const loja = (id: string): ShopSpec => ({ ...SPECS.find((s) => s.id === id)!, role: undefined });
const PIZZARIA: ShopSpec = { id: "pizzaria", fachada: ["fach_pizzaria_", "fach_salao_"], letras: ["let_pizza_01"], letrasScale: 1, label: "" };

const LINEUP: Record<ShopfrontKind, { left: ShopSpec; focus: ShopSpec; right: ShopSpec }> = {
  catalogo: { left: loja("salao"), focus: loja("ferragem"), right: loja("cafe") },
  cardapio: { left: loja("cafe"), focus: loja("lancheria"), right: PIZZARIA },
  "loja-virtual": { left: loja("lancheria"), focus: loja("moda"), right: loja("emporio") },
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function createShopfront({ canvas, root, kind }: { canvas: HTMLCanvasElement; root: HTMLElement; kind: ShopfrontKind }): (() => void) | null {
  let renderer: WebGLRenderer;
  const narrow = () => root.clientWidth < 900;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: !narrow(), alpha: false, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let W = root.clientWidth;
  let H = root.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow() ? 1.25 : 1.5));
  renderer.setSize(W, H, false);
  canvas.style.transition = "opacity 1s ease";
  canvas.style.opacity = "0";

  const scene = new Scene();
  const NIGHT = raw(0x060a14);
  scene.background = NIGHT;
  scene.fog = new FogExp2(NIGHT, 0.03);
  const camera = new PerspectiveCamera(34, W / H, 0.1, 200);
  iluminar(scene);
  const textures: Texture[] = [];
  const glow = radialTexture();
  textures.push(glow);
  const family = getComputedStyle(root).getPropertyValue("--font-rua-display").trim() || "system-ui, sans-serif";

  montarChao(scene, textures);

  let kit: Kit | null = null;
  let focus: Shop | null = null;
  let sides: Shop[] = [];
  const pin = new Group();
  const pinMat = new MeshLambertMaterial({ color: raw(0x5b97ff), emissive: raw(0x5b97ff), emissiveIntensity: 0.9 });
  const head = new Mesh(new SphereGeometry(0.7, 24, 16), pinMat);
  head.position.y = 1.5;
  const tip = new Mesh(new ConeGeometry(0.6, 1.4, 24), pinMat);
  tip.rotation.x = Math.PI;
  tip.position.y = 0.55;
  const halo = new Sprite(new SpriteMaterial({ map: glow, color: raw(0x5b97ff), transparent: true, opacity: 0.7, blending: AdditiveBlending, depthWrite: false }));
  halo.scale.set(2.6, 2.6, 1);
  halo.position.y = 1.4;
  pin.add(head, tip, halo);
  pin.scale.setScalar(0.001);
  const beamGeo = new CylinderGeometry(0.16, 0.5, 12, 24, 1, true);
  beamGeo.translate(0, 6, 0);
  const beam = new Mesh(beamGeo, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    uniforms: { uI: { value: 0 }, uT: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform float uI; uniform float uT; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 3.0) * uI; a *= 0.72 + 0.28 * sin(uT * 3.0 - vUv.y * 22.0); gl_FragColor = vec4(0.36,0.59,1.0, a * 0.4); }",
  }));
  scene.add(pin, beam);
  let lamps: Sprite[] = [];
  let ambiente: Ambiente | null = null;
  let pinY = 0;
  /** Câmera do pacote da página (ponto_camera_longe, ponto_camera_perto, ponto_alvo), se houver. */
  let shot: { far: Vector3; near: Vector3; tgt: Vector3 } | null = null;

  const build = (k: Kit) => {
    kit = k;
    textures.push(...k.textures);
    const lineup = LINEUP[kind];
    // a loja em destaque no centro, com a frente em (0, 0); as vizinhas encostadas, medidas pelo modelo
    focus = placeShop(scene, k, lineup.focus, { cx: 0, front: 0 }, family, textures);
    const fl = focus.cx - focus.w / 2;
    sides = [
      placeShop(scene, k, lineup.left, { right: fl - 0.02, front: 0 }, family, textures),
      placeShop(scene, k, lineup.right, { left: fl + focus.w + 0.02, front: 0 }, family, textures),
    ];
    // a rua em volta: a cena montada no Blender (pacote da página) ou um trecho com as peças dos pacotes
    const viva = montarCena(scene, k, glow);
    if (viva) {
      lamps = viva.lamps.map((l) => l.sprite);
      viva.luzes.forEach((m) => { m.emissiveIntensity = 0.8; });
      viva.bg.forEach((m) => { m.emissiveIntensity = 0.25; });
    } else {
      const todas = [focus, ...sides];
      ambiente = montarTrecho(scene, k, {
        glow, kind, reduce, mobile: narrow(), foco: focus,
        x0: Math.min(...todas.map((s) => s.cx - s.w / 2)),
        x1: Math.max(...todas.map((s) => s.cx + s.w / 2)),
      });
      lamps = ambiente.lamps.map((l) => l.sprite);
    }
    [focus, ...sides].forEach((s) => s.andares.forEach((m) => { m.emissiveIntensity = 0.26; }));

    const far = k.pontos.get("camera_longe")?.pos;
    const tgt = k.pontos.get("alvo")?.pos;
    if (far && tgt) shot = { far, near: k.pontos.get("camera_perto")?.pos ?? far, tgt };

    pin.position.copy(focus.pino);
    pinY = focus.pino.y;
    beam.position.set(focus.pino.x, focus.pino.y - 0.3, focus.pino.z);
    sides.forEach((s) => s.paint(0));
    focus.paint(0);
    canvas.style.opacity = "1";
    born = performance.now();
  };

  // ---------- entrada e quadro ----------
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const camPos = new Vector3();
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onResize = () => {
    W = root.clientWidth;
    H = root.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  const ro = new ResizeObserver(onResize);
  ro.observe(root);
  let visible = true;
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0 });
  io.observe(root);

  let raf = 0;
  let born = 0;
  let disposed = false;
  let last = 0;
  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = ms / 1000;
    const dt = Math.min(0.1, last ? t - last : 0.016);
    last = t;

    // acende: letreiro pisca (0,5 s), vitrine (1,2 s), pino e feixe (2 s). Sem animação: já aceso.
    const age = born ? (performance.now() - born) / 1000 : 0;
    const on = reduce ? 1 : clamp((age - 0.5) / 1.4);
    const flicker = !reduce && age > 0.4 && age < 1.1 && Math.sin(age * 40) > 0.2 ? 0.35 : 0;
    if (focus) focus.paint(Math.max(smooth(on), flicker));
    sides.forEach((s, i) => s.paint(smooth(clamp((age - 1.4 - i * 0.5) / 1.2)) * 0.55));
    const found = reduce ? 1 : smooth(clamp((age - 2) / 0.9));
    pin.scale.setScalar(Math.max(0.001, found * 0.5));
    pin.rotation.y = t * 0.8;
    pin.position.y = pinY + Math.sin(t * 2) * 0.15;
    (beam.material as ShaderMaterial).uniforms.uI.value = found;
    (beam.material as ShaderMaterial).uniforms.uT.value = t;
    ambiente?.andar(t);
    if (focus?.topo && !reduce) focus.topo.rotation.y = t * 0.4;
    lamps.forEach((l) => { (l.material as SpriteMaterial).opacity = 0.45 + 0.1 * Math.sin(t * 1.3); });

    // câmera: chega perto conforme a página rola e acompanha o mouse
    const r = root.getBoundingClientRect();
    const scroll = clamp(-r.top / Math.max(1, r.height));
    mouse.sx = lerp(mouse.sx, fine && !reduce ? mouse.x : 0, 1 - Math.exp(-dt * 3));
    mouse.sy = lerp(mouse.sy, fine && !reduce ? mouse.y : 0, 1 - Math.exp(-dt * 3));
    const cx = focus?.cx ?? 0;
    const drift = reduce ? 0 : Math.sin(t * 0.25) * 0.6;
    const isN = narrow();
    // no celular a fachada fica no alto da tela, menor, com o texto embaixo
    if (shot) {
      // câmera do Blender: de longe para perto conforme rola; no celular, mais afastada do alvo
      camPos.lerpVectors(shot.far, shot.near, smooth(scroll)).sub(shot.tgt).multiplyScalar(isN ? 1.9 : 1).add(shot.tgt);
      camera.position.set(camPos.x + mouse.sx * 1.6 + drift, camPos.y + (isN ? 2 : 0) - mouse.sy * 0.6, camPos.z);
      camera.lookAt(shot.tgt.x, shot.tgt.y + (isN ? 0.4 : 0), shot.tgt.z);
    } else {
      const dist = lerp(16, 10.5, smooth(scroll)) * (isN ? 1.9 : 1);
      camera.position.set(cx - (isN ? 3 : 5.5) + mouse.sx * 1.6 + drift, lerp(3.4, 2.6, scroll) + (isN ? 2 : 0) - mouse.sy * 0.6, dist);
      camera.lookAt(cx + 0.4, isN ? 2.6 : 2.2, 0);
    }
    camera.setViewOffset(W, H, isN ? 0 : -0.2 * W, isN ? 0.3 * H : 0, W, H);
    renderer.render(scene, camera);
  };
  camera.position.set(-5, 3.4, 16);
  raf = requestAnimationFrame(frame);
  loadKit(kind)
    .then((k) => { if (!disposed) build(k); else k.dispose(); })
    .catch((err) => { console.warn("[rua] fachada não carregou", err); canvas.style.opacity = "1"; });

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onMove);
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
    new Set(textures).forEach((tx) => tx.dispose());
    kit?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
