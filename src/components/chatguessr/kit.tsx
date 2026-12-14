"use client";

/* Peças básicas da sala Film Noir: material cartoon (toon com 3 tons),
   contorno preto nanquim, destaque interativo em vermelho Sin City,
   rótulos flutuantes 3D e texturas pintadas em canvas. */

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { useRoom, sfx } from "./store";
import { FLOATING_LABELS, NOIR, hotspotById, type HotspotId } from "./data";
import { FONT } from "./fonts";

export type V3 = [number, number, number];

export const INK = "#0b0b0d";
export const GLOW = NOIR.red;

/* ---------------- Material toon compartilhado ---------------- */

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([62, 62, 62, 255, 148, 148, 148, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

const materials = new Map<string, THREE.MeshToonMaterial>();
export function toon(color: string, opts: { map?: THREE.Texture | null; emissive?: string; side?: THREE.Side } = {}) {
  const key = `${color}|${opts.map?.uuid ?? ""}|${opts.emissive ?? ""}|${opts.side ?? 0}`;
  let m = materials.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({
      color,
      gradientMap: toonGradient(),
      map: opts.map ?? null,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0),
      side: opts.side ?? THREE.FrontSide,
    });
    materials.set(key, m);
  }
  return m;
}

/* ---------------- Geometrias compartilhadas ---------------- */

export const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 20),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
  sphere: new THREE.SphereGeometry(1, 18, 12),
  cone: new THREE.ConeGeometry(1, 1, 20),
  plane: new THREE.PlaneGeometry(1, 1),
  torus: new THREE.TorusGeometry(1, 0.12, 8, 28),
  leaf: (() => {
    const g = new THREE.SphereGeometry(1, 8, 6);
    g.scale(1, 0.25, 0.7);
    return g;
  })(),
};

/* ---------------- Hotspot: objetos clicáveis ---------------- */

const HotContext = createContext(false);
export const useHot = () => useContext(HotContext);

export function Hotspot({ id, children, onPick, at }: { id: HotspotId; children: ReactNode; onPick?: () => void; at?: V3 }) {
  const hover = useRoom((s) => s.hover === id);
  const focused = useRoom((s) => s.focus === id);
  const hintAt = useRoom((s) => s.hintAt);
  const onWall = useRoom((s) => s.wall === hotspotById(id).wall && s.focus === null);
  const group = useRef<THREE.Group>(null);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    if (!hintAt || !onWall) return;
    const on = setTimeout(() => setHint(true), 700);
    const off = setTimeout(() => setHint(false), 1750);
    return () => {
      clearTimeout(on);
      clearTimeout(off);
      setHint(false);
    };
  }, [hintAt, onWall]);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const target = hover && !focused ? 1.035 : 1;
    const s = THREE.MathUtils.lerp(g.scale.x, target, 0.2);
    g.scale.setScalar(s);
  });

  // Com `at`, o objeto cresce em torno do próprio ponto (e não da origem da parede).
  return (
    <group
      ref={group}
      position={at}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        useRoom.getState().setHover(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (useRoom.getState().hover === id) useRoom.getState().setHover(null);
        document.body.style.cursor = "";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        if (onPick) onPick();
        else {
          sfx.pick();
          useRoom.getState().open(id);
        }
      }}
    >
      <HotContext.Provider value={hover || focused || hint}>
        {at ? <group position={[-at[0], -at[1], -at[2]]}>{children}</group> : children}
      </HotContext.Provider>
    </group>
  );
}

/* ---------------- Rótulos flutuantes 3D (Moodboard págs. 5 e 6) ---------------- */

export function FloatingLabel({ id, p, scale = 1, r = [0, 0, 0] }: { id: HotspotId; p: V3; scale?: number; r?: V3 }) {
  const lang = useRoom((s) => s.lang);
  const hovered = useRoom((s) => s.hover === id);
  const anyFocus = useRoom((s) => s.focus !== null);
  const lines = FLOATING_LABELS[lang][id];

  const tex = useLiveTexture(
    512,
    220,
    (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";

      const lineH = 42;
      const startY = h - 78 - (lines.length - 1) * lineH;

      lines.forEach((line, idx) => {
        const y = startY + idx * lineH;
        g.font = `34px ${FONT.type}`;
        g.strokeStyle = "rgba(0, 0, 0, 0.92)";
        g.lineWidth = 8;
        g.strokeText(line, w / 2, y);
        g.fillStyle = hovered ? NOIR.yellow : "#f5f5f2";
        g.fillText(line, w / 2, y);
      });

      // Seta "v" apontando para o objeto abaixo
      const vy = h - 32;
      g.font = `36px ${FONT.type}`;
      g.strokeStyle = "rgba(0, 0, 0, 0.92)";
      g.lineWidth = 8;
      g.strokeText("V", w / 2, vy);
      g.fillStyle = hovered ? NOIR.red : "#f5f5f2";
      g.fillText("V", w / 2, vy);
    },
    `fl-${lang}-${id}-${hovered ? "1" : "0"}`,
  );

  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        toneMapped: false,
      }),
    [tex],
  );
  useEffect(() => () => mat.dispose(), [mat]);

  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const bob = Math.sin(clock.elapsedTime * 2.1 + p[0]) * 0.022;
    m.position.y = THREE.MathUtils.lerp(m.position.y, p[1] + bob + (hovered ? 0.045 : 0), 0.16);
    const targetOpacity = anyFocus ? 0 : 0.96;
    const material = m.material as THREE.MeshBasicMaterial;
    material.opacity = THREE.MathUtils.lerp(material.opacity, targetOpacity, 0.15);
  });

  return (
    <mesh
      ref={ref}
      geometry={GEO.plane}
      material={mat}
      position={p}
      rotation={r}
      scale={[1.55 * scale, 0.66 * scale, 1]}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        useRoom.getState().setHover(id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (useRoom.getState().hover === id) useRoom.getState().setHover(null);
        document.body.style.cursor = "";
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        sfx.pick();
        useRoom.getState().open(id);
      }}
    />
  );
}

/* ---------------- Primitivo com contorno ---------------- */

type PrimProps = {
  geo?: keyof typeof GEO | THREE.BufferGeometry;
  p?: V3;
  s?: V3 | number;
  r?: V3;
  c?: string;
  map?: THREE.Texture | null;
  emissive?: string;
  line?: number;
  noLine?: boolean;
  side?: THREE.Side;
  material?: THREE.Material;
};

export function P({ geo = "box", p, s = 1, r, c = "#888", map, emissive, line = 0.018, noLine, side, material }: PrimProps) {
  const hot = useHot();
  const base = typeof geo === "string" ? GEO[geo] : geo;
  const [sx, sy, sz] = typeof s === "number" ? [s, s, s] : s;
  // A escala vai para a geometria: o contorno fica com a mesma espessura em todo objeto.
  const g = useMemo(() => {
    if (noLine) return base;
    const clone = base.clone();
    clone.scale(sx, sy, sz);
    return clone;
  }, [base, sx, sy, sz, noLine]);
  useEffect(() => () => void (g !== base && g.dispose()), [g, base]);
  const mat = material ?? toon(c, { map, emissive, side });
  return (
    <mesh geometry={g} material={mat} position={p} scale={noLine ? [sx, sy, sz] : 1} rotation={r}>
      {!noLine && (
        <Outlines
          thickness={hot ? 5.5 : Math.max(1.2, line * 140)}
          color={hot ? GLOW : INK}
          angle={Math.PI}
        />
      )}
    </mesh>
  );
}

/* Cilindro "deitado" para puxadores e varões (eixo X). */
export function Handle({ p, w = 0.22, c = "#b8b8be" }: { p: V3; w?: number; c?: string }) {
  return (
    <group position={p}>
      <P geo="cyl8" s={[0.022, w, 0.022]} r={[0, 0, Math.PI / 2]} c={c} line={0.008} />
      <P geo="box" p={[-w / 2 + 0.02, 0, -0.025]} s={[0.03, 0.03, 0.05]} c={c} line={0.006} />
      <P geo="box" p={[w / 2 - 0.02, 0, -0.025]} s={[0.03, 0.03, 0.05]} c={c} line={0.006} />
    </group>
  );
}

/* Gaveteiro de aço cinza-chumbo noir (com destaque opcional para gaveta interativa). */
export function FilingCabinet({
  p,
  drawers = 4,
  h = 2.6,
  w = 1.1,
  open = -1,
  accentLabel = false,
}: {
  p: V3;
  drawers?: number;
  h?: number;
  w?: number;
  open?: number;
  accentLabel?: boolean;
}) {
  const dh = (h - 0.16) / drawers;
  return (
    <group position={p}>
      <P p={[0, h / 2, 0.35]} s={[w, h, 0.7]} c="#46464c" line={0.025} />
      {Array.from({ length: drawers }, (_, i) => (
        <Drawer
          key={i}
          y={0.08 + dh * (drawers - 1 - i) + dh / 2}
          h={dh - 0.07}
          w={w - 0.14}
          open={open === i}
          accent={accentLabel && i === 0}
        />
      ))}
    </group>
  );
}

const FOLDER_COLORS = [NOIR.red, "#cfcfd4", NOIR.yellow, "#b2b2b8", NOIR.green];

function Drawer({ y, h, w, open, accent }: { y: number; h: number; w: number; open: boolean; accent?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, open ? 0.55 : 0, 0.1);
  });
  return (
    <group ref={ref}>
      <P p={[0, y, 0.72]} s={[w, h, 0.06]} c="#5a5a60" line={0.015} />
      <P p={[0, y + h * 0.2, 0.76]} s={[0.32, 0.13, 0.02]} c={accent ? NOIR.red : "#dedee2"} line={0.01} />
      <P p={[0, y + h * 0.2, 0.765]} s={[0.36, 0.17, 0.01]} c="#8e8e94" noLine />
      <Handle p={[0, y - h * 0.2, 0.8]} w={0.34} />
      {open && <P p={[0, y + h * 0.05, 0.35]} s={[w - 0.04, h * 0.85, 0.7]} c="#2a2a2f" noLine />}
      {open &&
        [0, 1, 2, 3, 4].map((k) => (
          <P
            key={k}
            p={[-w / 2 + 0.15 + k * 0.17, y + h * 0.35, 0.3 + (k % 2) * 0.05]}
            s={[0.12, h * 0.55, 0.5]}
            c={FOLDER_COLORS[k]}
            line={0.008}
          />
        ))}
    </group>
  );
}

/* Planta pendente: vaso cinza-chumbo + folhas verdes quebrando o P&B (Moodboard pág. 6). */
export function HangingPlant({ p, vines = 5, length = 1.6, scale = 1 }: { p: V3; vines?: number; length?: number; scale?: number }) {
  const leaves = useMemo(() => {
    const out: { pos: V3; rot: V3; s: number }[] = [];
    const rnd = makeRng(7);
    for (let v = 0; v < vines; v++) {
      const ang = (v / vines) * Math.PI * 2 + 0.4;
      const len = length * (0.55 + rnd() * 0.45);
      const n = Math.round(len / 0.14);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const r = 0.22 + t * 0.12;
        out.push({
          pos: [Math.cos(ang) * r + Math.sin(i) * 0.04, 0.1 - t * len, Math.sin(ang) * r * 0.6 + 0.1],
          rot: [rnd() * 0.8 - 0.4 + 1.1, ang, rnd() * 1.2 - 0.6],
          s: 0.1 + rnd() * 0.035,
        });
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      out.push({ pos: [Math.cos(a) * 0.18, 0.22 + (i % 3) * 0.06, Math.sin(a) * 0.12 + 0.1], rot: [0.5, a, 0.6], s: 0.13 });
    }
    return out;
  }, [vines, length]);
  return (
    <group position={p} scale={scale}>
      <P geo="cyl" p={[0, 0.05, 0.1]} s={[0.2, 0.28, 0.2]} c="#38383d" />
      <P geo="cyl" p={[0, 0.2, 0.1]} s={[0.23, 0.06, 0.23]} c="#4a4a50" line={0.012} />
      {leaves.map((l, i) => (
        <P key={i} geo="leaf" p={l.pos} r={l.rot} s={l.s} c={i % 3 ? NOIR.green : NOIR.greenDark} line={0.01} />
      ))}
    </group>
  );
}

/* Cone de luz branco-prateado de filme noir. */
export function LightCone({ p, r = [0, 0, 0], radius = 1.2, height = 2.5, opacity = 0.13 }: { p: V3; r?: V3; radius?: number; height?: number; opacity?: number }) {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#f2f2ef",
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [opacity],
  );
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(radius, height, 28, 1, true);
    g.translate(0, -height / 2, 0);
    return g;
  }, [radius, height]);
  return <mesh geometry={geo} material={mat} position={p} rotation={r} raycast={() => null} />;
}

/* Vapor saindo de uma caneca. */
export function Steam({ p }: { p: V3 }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#e4e4e8", transparent: true, opacity: 0.5, depthWrite: false }), []);
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * 0.35 + i / 4) % 1;
      m.position.set(Math.sin(t * 7 + i) * 0.04, t * 0.45, 0);
      m.scale.setScalar(0.025 + t * 0.05);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - t);
    });
  });
  return (
    <group position={p}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(m) => void (refs.current[i] = m)} geometry={GEO.sphere} material={mat.clone()} raycast={() => null} />
      ))}
    </group>
  );
}

/** Aleatório determinístico (mesma sala a cada visita). */
export function makeRng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/* ---------------- Texturas pintadas em canvas ---------------- */

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Granulação monocromática P&B de papel/parede noir. */
export function speckle(g: CanvasRenderingContext2D, w: number, h: number, amount = 0.07, n = 3000) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${amount})` : `rgba(0,0,0,${amount * 1.4})`;
    const s = Math.random() * 2.2 + 0.6;
    g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
}

export function useTexture(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat?: [number, number]) {
  return useMemo(() => {
    const t = canvasTexture(w, h, draw);
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/** Textura que é redesenhada quando os dados mudam (a antiga é descartada). */
export function useLiveTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, key: string) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tex = useMemo(() => canvasTexture(w, h, draw), [key]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** Tela animada: redesenha o canvas ~12 vezes por segundo (TV, mostrador do rádio). */
export function useScreenTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void, fps = 12) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    return t;
  }, [w, h]);
  const live = useRef<THREE.CanvasTexture | null>(null);
  const last = useRef(-1);
  useEffect(() => {
    live.current = tex;
    return () => {
      live.current = null;
      tex.dispose();
    };
  }, [tex]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const cur = live.current;
    if (!cur || (last.current >= 0 && t - last.current < 1 / fps)) return;
    last.current = t;
    const g = (cur.image as HTMLCanvasElement).getContext("2d");
    if (!g) return;
    draw(g, w, h, t);
    cur.needsUpdate = true;
  });
  return tex;
}

export function wrapLines(g: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
