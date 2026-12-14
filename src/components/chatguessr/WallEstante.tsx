"use client";

/* Parede da estante (Moodboard pág. 6):
   - Ambiente P&B Noir (cabideiro, relógio, cantinho do café, armários e fichários)
   - Elementos coloridos seletivos quebrando o P&B: folhas verdes, alguns livros
     em vermelho/verde/dourado, globo com continentes verdes, alfinetes vermelhos
   - Textos flutuantes 3D: IDIOMA, ARQUIVO (FAQ), CASOS
   - O mural de cortiça é enfeite: os recados batidos na máquina de escrever vão para ele. */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FilingCabinet, FloatingLabel, HangingPlant, makeRng, Hotspot, LightCone, P, Steam, canvasTexture, speckle, useTexture, wrapLines } from "./kit";
import { Picture } from "./WallMesa";
import { CardboardBox, FloorSheets } from "./Props";
import { useRoom } from "./store";
import { LANGS, NOIR } from "./data";
import { FONT } from "./fonts";

/* ---------------- Cabideiro com sobretudo e guarda-chuva em P&B ---------------- */

function CoatRack() {
  const coat = "#58585e";
  const coatDark = "#3f3f45";
  return (
    <group position={[-5.15, 0, 0.75]}>
      <P geo="cyl" p={[0, 0.05, 0]} s={[0.38, 0.1, 0.38]} c="#1e1e22" />
      <P geo="cyl" p={[0, 1.7, 0]} s={[0.05, 3.3, 0.05]} c="#28282d" />
      <P geo="sphere" p={[0, 3.4, 0]} s={0.09} c="#28282d" />
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        return (
          <group key={i} position={[0, 3.1, 0]} rotation={[0, a, 0]}>
            <P geo="cyl8" p={[0.13, 0.08, 0]} r={[0, 0, -0.9]} s={[0.022, 0.34, 0.022]} c="#28282d" line={0.008} />
            <P geo="sphere" p={[0.27, 0.2, 0]} s={0.035} c="#28282d" line={0.008} />
          </group>
        );
      })}
      {/* sobretudo noir */}
      <group position={[0.08, 0, 0.22]}>
        <P geo="cone" p={[0, 1.95, 0]} s={[0.5, 2.1, 0.28]} c={coat} line={0.022} />
        <P p={[0, 1.6, 0.06]} s={[0.62, 0.08, 0.3]} c={coatDark} line={0.012} />
        <P geo="cone" p={[-0.12, 2.75, 0.12]} r={[0.2, 0, 0.35]} s={[0.12, 0.45, 0.06]} c={coatDark} line={0.012} />
        <P geo="cone" p={[0.12, 2.75, 0.12]} r={[0.2, 0, -0.35]} s={[0.12, 0.45, 0.06]} c={coatDark} line={0.012} />
        <P geo="cyl" p={[0.42, 1.95, -0.02]} r={[0, 0, -0.08]} s={[0.1, 1.3, 0.1]} c={coat} line={0.016} />
        {[1.9, 2.15].map((y) => (
          <P key={y} geo="sphere" p={[0.03, y, 0.18]} s={0.025} c="#161619" noLine />
        ))}
      </group>
      {/* guarda-chuva */}
      <group position={[0.42, 0, 0.5]} rotation={[0, 0, -0.08]}>
        <P geo="cone" p={[0, 0.85, 0]} r={[Math.PI, 0, 0]} s={[0.1, 1.15, 0.1]} c="#18181c" line={0.012} />
        <P geo="cyl8" p={[0, 1.5, 0]} s={[0.018, 0.3, 0.018]} c="#18181c" line={0.008} />
        <P geo="torus" p={[0.07, 1.66, 0]} r={[0, 0, 0]} s={0.07} c="#323238" line={0.008} />
        <P geo="cyl8" p={[0, 0.18, 0]} s={[0.01, 0.12, 0.01]} c="#18181c" noLine />
      </group>
    </group>
  );
}

/* ---------------- Relógio P&B com a hora certa ---------------- */

function Clock() {
  const face = useTexture("clock-noir", 256, 256, (g, w, h) => {
    g.fillStyle = "#e6e6e4";
    g.beginPath();
    g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
    g.fill();
    speckle(g, w, h, 0.05, 600);
    g.fillStyle = "#111113";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `30px ${FONT.type}`;
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.fillText(String(i), w / 2 + Math.cos(a) * 96, h / 2 + Math.sin(a) * 96);
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const r1 = i % 5 ? 118 : 112;
      g.fillRect(w / 2 + Math.cos(a) * r1 - 1.5, h / 2 + Math.sin(a) * r1 - 1.5, 3, 3);
    }
  });
  const hour = useRef<THREE.Group>(null);
  const min = useRef<THREE.Group>(null);
  useFrame(() => {
    const d = new Date();
    const m = d.getMinutes() + d.getSeconds() / 60;
    const hr = (d.getHours() % 12) + m / 60;
    if (min.current) min.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(hr / 12) * Math.PI * 2;
  });
  return (
    <group position={[-3.2, 4.05, 0.06]}>
      <P geo="cyl" r={[Math.PI / 2, 0, 0]} s={[0.6, 0.1, 0.6]} c="#222226" line={0.02} />
      <P geo="plane" p={[0, 0, 0.052]} s={[1.04, 1.04, 1]} map={face} c="#ffffff" noLine />
      <group ref={hour} position={[0, 0, 0.07]}>
        <P p={[0, 0.14, 0]} s={[0.045, 0.3, 0.01]} c="#111113" noLine />
      </group>
      <group ref={min} position={[0, 0, 0.08]}>
        <P p={[0, 0.2, 0]} s={[0.03, 0.42, 0.01]} c="#111113" noLine />
      </group>
      <P geo="cyl" p={[0, 0, 0.09]} r={[Math.PI / 2, 0, 0]} s={[0.035, 0.02, 0.035]} c="#111113" noLine />
    </group>
  );
}

/* ---------------- Mural de recados (enfeite) ---------------- */

function NoteCard({ text, p, r, color }: { text: string; p: [number, number, number]; r: number; color: string }) {
  const tex = useMemo(
    () =>
      canvasTexture(160, 160, (g, w, h) => {
        g.fillStyle = color;
        g.fillRect(0, 0, w, h);
        speckle(g, w, h, 0.05, 300);
        g.fillStyle = "#111113";
        g.font = `17px ${FONT.type}`;
        wrapLines(g, text, w - 24)
          .slice(0, 6)
          .forEach((l, i) => g.fillText(l, 12, 34 + i * 21));
      }),
    [text, color],
  );
  return (
    <group position={p} rotation={[0, 0, r]}>
      <P geo="plane" s={[0.34, 0.34, 1]} map={tex} c="#ffffff" line={0.006} />
      <P geo="sphere" p={[0, 0.14, 0.02]} s={0.024} c={NOIR.red} line={0.005} />
    </group>
  );
}

function Corkboard() {
  const notes = useRoom((s) => s.notes);
  const cork = useTexture("cork-small-noir", 512, 360, (g, w, h) => {
    g.fillStyle = "#56565c";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = Math.random() > 0.5 ? "rgba(25,25,28,0.38)" : "rgba(185,185,192,0.25)";
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    // recorte de jornal P&B com foto
    g.save();
    g.translate(40, 34);
    g.rotate(-0.03);
    g.fillStyle = "#e0e0dc";
    g.fillRect(0, 0, 150, 190);
    g.fillStyle = "#828288";
    g.fillRect(12, 12, 126, 86);
    g.fillStyle = "#222226";
    for (let i = 0; i < 6; i++) g.fillRect(18 + i * 20, 98 - 20 - Math.random() * 50, 16, 80);
    g.fillStyle = "#3c3c42";
    for (let i = 0; i < 7; i++) g.fillRect(12, 110 + i * 11, 80 + Math.random() * 46, 5);
    g.restore();
    g.save();
    g.translate(212, 60);
    g.rotate(0.04);
    g.fillStyle = "#e0e0dc";
    g.fillRect(0, 0, 110, 80);
    g.fillStyle = "#58585e";
    for (let i = 0; i < 5; i++) g.fillRect(10, 14 + i * 12, 70 + Math.random() * 20, 4);
    g.restore();
    speckle(g, w, h, 0.05, 1500);
  });
  const slots: [number, number, number][] = [
    [0.15, 0.25, -0.05],
    [0.55, 0.28, 0.06],
    [0.2, -0.2, 0.04],
    [0.58, -0.18, -0.07],
    [-0.25, -0.32, 0.05],
    [-0.62, -0.32, -0.04],
  ];
  const fixed = [
    { text: "Ranking zera no beta?", color: "#e8e8e4" },
    { text: "Duelo 1x1 às 21h", color: "#dcdcd8" },
  ];
  const all = [...fixed, ...notes.map((n) => ({ text: n.text, color: NOIR.yellow }))].slice(-6);
  return (
    <group position={[-3.35, 2.62, 0.05]}>
      <P s={[1.95, 1.32, 0.07]} c="#222226" line={0.02} />
      <P geo="plane" p={[0, 0, 0.04]} s={[1.8, 1.17, 1]} map={cork} c="#ffffff" noLine />
      {all.map((n, i) => (
        <NoteCard key={`${i}-${n.text}`} text={n.text} color={n.color} p={[slots[i][0], slots[i][1], 0.05 + i * 0.002]} r={slots[i][2]} />
      ))}
    </group>
  );
}

/* ---------------- Cantinho do café em P&B ---------------- */

function CoffeeCorner() {
  return (
    <group position={[-3.3, 0, 0.4]}>
      <P p={[0, 0.55, 0]} s={[1.75, 1.1, 0.75]} c="#242428" />
      <P p={[0, 1.13, 0.02]} s={[1.85, 0.07, 0.82]} c="#303036" />
      {[-0.42, 0.42].map((x) => (
        <group key={x}>
          <P p={[x, 0.55, 0.39]} s={[0.78, 0.92, 0.04]} c="#2d2d33" line={0.012} />
          <P geo="cyl8" p={[x + (x < 0 ? 0.3 : -0.3), 0.62, 0.43]} s={[0.022, 0.26, 0.022]} c="#b8b8be" line={0.006} />
        </group>
      ))}
      {/* bule */}
      <group position={[-0.5, 1.17, 0.05]}>
        <P geo="cyl" p={[0, 0.17, 0]} s={[0.16, 0.34, 0.16]} c="#b8b8be" />
        <P geo="cone" p={[0, 0.39, 0]} s={[0.15, 0.1, 0.15]} c="#9e9ea4" line={0.012} />
        <P geo="sphere" p={[0, 0.46, 0]} s={0.035} c="#1c1c20" line={0.008} />
        <P geo="cyl8" p={[0.2, 0.22, 0]} r={[0, 0, -0.9]} s={[0.025, 0.22, 0.025]} c="#b8b8be" line={0.008} />
        <P geo="torus" p={[-0.2, 0.2, 0]} s={0.09} c="#1c1c20" line={0.008} />
      </group>
      <group position={[0.05, 1.17, 0.12]}>
        <P geo="cyl" p={[0, 0.1, 0]} s={[0.08, 0.2, 0.08]} c="#ecece8" />
        <P geo="torus" p={[0.09, 0.1, 0]} s={0.05} c="#ecece8" line={0.006} />
        <P geo="cyl" p={[0, 0.195, 0]} s={[0.068, 0.01, 0.068]} c="#161619" noLine />
        <Steam p={[0, 0.25, 0]} />
      </group>
      <group position={[0.5, 1.17, 0.05]}>
        <P geo="cyl" p={[0, 0.13, 0]} s={[0.1, 0.26, 0.1]} c="#222226" />
        <P geo="cyl" p={[0, 0.28, 0]} s={[0.105, 0.05, 0.105]} c="#141417" line={0.008} />
      </group>
    </group>
  );
}

/* ---------------- Estante P&B com livros seletivamente coloridos (Moodboard pág. 6) ---------------- */

const GREY_BOOKS = ["#202024", "#34343a", "#4a4a52", "#62626a", "#2b2b30", "#76767e", "#3d3d44"];

function Books({
  x0,
  x1,
  y,
  seed,
  depth = 0.4,
  accentIndex,
  accentColor,
}: {
  x0: number;
  x1: number;
  y: number;
  seed: number;
  depth?: number;
  accentIndex?: number;
  accentColor?: string;
}) {
  const books = useMemo(() => {
    const r = makeRng(seed);
    const out: { x: number; w: number; h: number; c: string; accent: boolean }[] = [];
    let x = x0;
    let idx = 0;
    while (x < x1) {
      const w = 0.075 + r() * 0.055;
      if (x + w > x1) break;
      const isAccent = accentIndex !== undefined && accentColor !== undefined && idx === accentIndex;
      out.push({
        x: x + w / 2,
        w: isAccent ? Math.max(w, 0.1) : w,
        h: isAccent ? 0.58 : 0.42 + r() * 0.22,
        c: isAccent ? accentColor! : GREY_BOOKS[Math.floor(r() * GREY_BOOKS.length)],
        accent: isAccent,
      });
      x += w + 0.008;
      idx++;
    }
    return out;
  }, [x0, x1, seed, accentIndex, accentColor]);
  return (
    <group>
      {books.map((b, i) => (
        <group key={i} position={[b.x, y + b.h / 2, 0.3]}>
          <P s={[b.w, b.h, depth]} c={b.c} line={0.01} />
          <P
            p={[0, b.h * 0.3, depth / 2 + 0.002]}
            s={[b.w * 0.9, 0.025, 0.004]}
            c={b.accent ? "#f2f2ef" : "#a8a8b0"}
            noLine
          />
          <P
            p={[0, -b.h * 0.3, depth / 2 + 0.002]}
            s={[b.w * 0.9, 0.025, 0.004]}
            c={b.accent ? "#f2f2ef" : "#a8a8b0"}
            noLine
          />
        </group>
      ))}
    </group>
  );
}

function Binders({ x, y, n = 3, c = "#242429" }: { x: number; y: number; n?: number; c?: string }) {
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[x + i * 0.17, y + 0.3, 0.3]}>
          <P s={[0.15, 0.6, 0.42]} c={c} line={0.012} />
          <P p={[0, 0.1, 0.212]} s={[0.1, 0.26, 0.004]} c="#e4e4e2" noLine />
          <P geo="cyl" p={[0, -0.16, 0.214]} r={[Math.PI / 2, 0, 0]} s={[0.035, 0.005, 0.035]} c="#e4e4e2" line={0.005} />
        </group>
      ))}
    </group>
  );
}

function Papers({ x, y, n = 8, w = 0.45 }: { x: number; y: number; n?: number; w?: number }) {
  return (
    <group position={[x, y, 0.3]}>
      {Array.from({ length: n }, (_, i) => (
        <P key={i} p={[Math.sin(i * 2.1) * 0.015, 0.012 + i * 0.022, 0]} s={[w, 0.018, 0.34]} c={i % 2 ? "#e8e8e6" : "#d4d4d2"} line={0.005} />
      ))}
    </group>
  );
}

function Globe() {
  const lang = useRoom((s) => s.lang);
  const tex = useTexture("globe-noir-green", 512, 256, (g, w, h) => {
    // Oceano cinza P&B + continentes verdes (exatamente como na pág. 6 do Moodboard)
    g.fillStyle = "#96969c";
    g.fillRect(0, 0, w, h);
    g.fillStyle = NOIR.green;
    const blob = (cx: number, cy: number, rx: number, ry: number) => {
      g.beginPath();
      for (let a = 0; a < Math.PI * 2; a += 0.3) {
        const k = 0.75 + Math.sin(a * 3 + cx) * 0.25;
        g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
      }
      g.fill();
    };
    blob(150, 80, 55, 45); // América do Norte
    blob(185, 170, 30, 55); // América do Sul
    blob(265, 75, 30, 25); // Europa
    blob(275, 150, 38, 52); // África
    blob(370, 80, 80, 40); // Ásia
    blob(420, 180, 30, 18); // Oceania
    g.strokeStyle = "rgba(25,25,28,0.35)";
    for (let x = 0; x < w; x += 32) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    speckle(g, w, h, 0.06, 1500);
  });
  const sphere = useRef<THREE.Mesh>(null);
  const target = LANGS.find((l) => l.id === lang)!.lon;
  useFrame((_, dt) => {
    if (!sphere.current) return;
    const goal = -THREE.MathUtils.degToRad(target) - Math.PI / 2;
    sphere.current.rotation.y = THREE.MathUtils.lerp(sphere.current.rotation.y, goal, 1 - Math.pow(0.02, dt));
  });
  const mat = useMemo(() => new THREE.MeshToonMaterial({ map: tex }), [tex]);
  return (
    <>
      <FloatingLabel id="globo" p={[0.92, 2.95, 0.65]} scale={0.85} />
      <Hotspot id="globo">
        <group position={[1.15, 2.02, 0.32]}>
          <P geo="cyl" p={[0, 0.03, 0]} s={[0.18, 0.06, 0.18]} c="#222226" />
          <P geo="cyl8" p={[0, 0.12, 0]} s={[0.03, 0.14, 0.03]} c="#222226" line={0.008} />
          <group position={[0, 0.42, 0]} rotation={[0, 0, 0.4]}>
            <mesh ref={sphere} scale={0.26} material={mat}>
              <sphereGeometry args={[1, 28, 18]} />
            </mesh>
            <P geo="torus" s={[0.3, 0.3, 0.6]} r={[0, Math.PI / 2, 0]} c="#7a7a80" line={0.008} />
          </group>
        </group>
      </Hotspot>
    </>
  );
}

function Bookshelf() {
  const W = 3.6;
  const levels = [1.25, 2.0, 2.75, 3.5];
  return (
    <group position={[-0.3, 0, 0]}>
      {/* caixa P&B noir */}
      <P p={[0, 2.15, 0.02]} s={[W, 4.3, 0.04]} c="#141418" noLine />
      <P p={[-W / 2, 2.15, 0.3]} s={[0.12, 4.3, 0.62]} c="#242429" line={0.02} />
      <P p={[W / 2, 2.15, 0.3]} s={[0.12, 4.3, 0.62]} c="#242429" line={0.02} />
      <P p={[0, 4.33, 0.3]} s={[W + 0.14, 0.12, 0.66]} c="#303036" line={0.02} />
      {levels.map((y) => (
        <P key={y} p={[0, y - 0.03, 0.31]} s={[W - 0.1, 0.06, 0.6]} c="#303036" line={0.014} />
      ))}
      {/* armário de baixo */}
      <P p={[0, 0.6, 0.32]} s={[W - 0.1, 1.18, 0.6]} c="#242429" />
      {[-1.3, -0.45, 0.45, 1.3].map((x) => (
        <P key={x} p={[x, 0.6, 0.63]} s={[0.8, 1.0, 0.03]} c="#2e2e34" line={0.012} />
      ))}
      {[-0.95, -0.82, 0.82, 0.95].map((x) => (
        <P key={x} geo="cyl8" p={[x, 0.68, 0.67]} s={[0.02, 0.24, 0.02]} c="#b8b8be" line={0.006} />
      ))}

      <FloatingLabel id="livros" p={[-0.45, 4.62, 0.68]} scale={0.9} />
      <Hotspot id="livros">
        <group>
          {/* prateleira 1: 1 livro vermelho carmim */}
          <Papers x={-1.2} y={1.25} n={9} w={0.7} />
          <Books x0={-0.75} x1={0.25} y={1.25} seed={11} accentIndex={5} accentColor={NOIR.red} />
          <P p={[1.1, 1.47, 0.3]} s={[0.95, 0.44, 0.5]} c="#8c8c92" />
          <P p={[1.1, 1.5, 0.556]} s={[0.36, 0.1, 0.01]} c="#e8e8e6" line={0.006} />
          {/* prateleira 2: 1 livro amarelo/ouro */}
          <Binders x={-1.55} y={2.0} n={3} />
          <Books x0={-1.0} x1={-0.55} y={2.0} seed={22} accentIndex={1} accentColor={NOIR.yellowDark} />
          <group position={[-0.05, 2.0, 0.3]}>
            <P p={[0, 0.22, 0]} s={[0.85, 0.44, 0.42]} c="#36363c" line={0.016} />
            <P p={[0, 0.3, 0.215]} s={[0.12, 0.1, 0.02]} c="#b8b8be" line={0.006} />
            <P p={[0, 0.445, 0]} s={[0.87, 0.03, 0.44]} c="#28282e" line={0.008} />
          </group>
          {/* prateleira 3: 1 livro verde */}
          <Books x0={-1.65} x1={-0.75} y={2.75} seed={33} accentIndex={2} accentColor={NOIR.green} />
          <group position={[-0.35, 2.75, 0.32]}>
            <P p={[0, 0.16, 0]} s={[0.46, 0.3, 0.22]} c="#222226" line={0.014} />
            <P p={[0, 0.33, 0]} s={[0.36, 0.06, 0.2]} c="#b8b8be" line={0.01} />
            <P geo="cyl" p={[0, 0.15, 0.14]} r={[Math.PI / 2, 0, 0]} s={[0.1, 0.12, 0.1]} c="#323238" line={0.01} />
            <P geo="cyl" p={[0, 0.15, 0.205]} r={[Math.PI / 2, 0, 0]} s={[0.065, 0.01, 0.065]} c="#787880" line={0.006} />
          </group>
          <Papers x={0.25} y={2.75} n={7} w={0.55} />
          <Books x0={0.6} x1={1.65} y={2.75} seed={44} />
          {/* prateleira 4: 1 livro vermelho carmim */}
          <Books x0={-1.65} x1={-0.6} y={3.5} seed={55} accentIndex={4} accentColor={NOIR.red} />
          <Papers x={-0.25} y={3.5} n={6} w={0.5} />
          <Binders x={0.3} y={3.5} n={3} c="#2a2a30" />
          <Books x0={0.85} x1={1.65} y={3.5} seed={66} />
          {/* topo */}
          <P p={[-1.0, 4.62, 0.3]} s={[0.95, 0.46, 0.55]} c="#88888e" />
          <P p={[-1.0, 4.65, 0.58]} s={[0.36, 0.1, 0.01]} c="#e8e8e6" line={0.006} />
          <P p={[-0.05, 4.56, 0.3]} s={[0.75, 0.34, 0.5]} c="#7a7a80" />
        </group>
      </Hotspot>
      <Globe />
      <HangingPlant p={[1.45, 4.4, 0.2]} vines={5} length={2.0} scale={1.15} />
    </group>
  );
}

/* ---------------- Arquivo de aço (CASOS / ranking) e luminária de parede ---------------- */

function Archive() {
  const focus = useRoom((s) => s.focus);
  return (
    <>
      <FloatingLabel id="arquivo" p={[3.75, 3.65, 0.55]} scale={0.9} />
      <Hotspot id="arquivo">
        <group>
          <FilingCabinet p={[3.75, 0, 0]} drawers={4} h={2.75} w={1.2} open={focus === "arquivo" ? 1 : -1} accentLabel />
          <P p={[3.6, 2.97, 0.38]} s={[0.95, 0.42, 0.6]} c="#8e8e94" />
          <P p={[3.6, 3.0, 0.685]} s={[0.36, 0.1, 0.01]} c={NOIR.red} line={0.006} />
          <group position={[3.0, 2.75, 0.4]}>
            {[0, 1, 2, 3, 4].map((i) => (
              <P key={i} p={[0, 0.02 + i * 0.03, 0]} r={[0, i * 0.05, 0]} s={[0.5, 0.025, 0.36]} c={i % 2 ? "#e8e8e6" : "#d4d4d2"} line={0.005} />
            ))}
          </group>
        </group>
      </Hotspot>
    </>
  );
}

function WallLamp() {
  return (
    <group position={[4.75, 4.45, 0]}>
      <P geo="cyl" p={[0, 0, 0.03]} r={[Math.PI / 2, 0, 0]} s={[0.12, 0.06, 0.12]} c="#222226" />
      <P geo="cyl8" p={[0, 0, 0.3]} r={[Math.PI / 2, 0, 0]} s={[0.025, 0.55, 0.025]} c="#222226" line={0.008} />
      <group position={[0, -0.05, 0.6]} rotation={[0.55, 0, 0]}>
        <P geo="cone" p={[0, -0.05, 0]} s={[0.32, 0.3, 0.32]} c="#28282e" side={THREE.DoubleSide} />
        <P geo="sphere" p={[0, -0.18, 0]} s={0.09} c="#f6f6f2" emissive="#e8e8e2" noLine />
        <LightCone p={[0, -0.2, 0]} radius={1.5} height={2.6} opacity={0.1} />
      </group>
      <pointLight position={[0, -0.6, 0.9]} intensity={7.2} distance={5} decay={1.6} color="#f2f2ee" />
    </group>
  );
}

export default function WallEstante() {
  return (
    <group>
      <CoatRack />
      <Clock />
      <Corkboard />
      <CoffeeCorner />
      <Bookshelf />
      <Archive />
      <WallLamp />
      <Picture p={[5.35, 3.0, 0.05]} kind="bridge" w={0.95} h={1.05} />
      <CardboardBox p={[5.15, 0, 0.5]} ry={-0.15} s={[0.8, 0.55, 0.55]} />
      <CardboardBox p={[5.18, 0.55, 0.5]} ry={0.3} s={[0.55, 0.4, 0.42]} c="#9a9aa0" />
      <FloorSheets
        items={[
          [-1.6, 2.7, 0.3],
          [2.3, 2.4, -0.4],
          [-4.6, 1.9, 0.9],
        ]}
      />
      <pointLight position={[-0.3, 3.2, 2]} intensity={3.2} distance={5} decay={1.8} color="#ecece8" />
    </group>
  );
}
