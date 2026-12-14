"use client";

/* Parede da escrivaninha (Noir P&B + destaques Sin City), a cena central:
   escrivaninha de madeira escura com o telefone (canal), a pasta do caso (começar)
   e a máquina de escrever (recado) lado a lado; rádio amador (Twitch) à esquerda,
   TV dos campeonatos à direita, arquivos, caixas e papéis como na referência. */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FilingCabinet, FloatingLabel, GEO, Handle, HangingPlant, Hotspot, LightCone, P, makeRng, speckle, useLiveTexture, useTexture, wrapLines } from "./kit";
import { RadioStation, TvCorner, CaseFolder } from "./Gadgets";
import { BoxStack, Bin, CardboardBox, Fedora, FloorSheets, LightSlats, Mug, WoodChair, WorldMap } from "./Props";
import { useRoom } from "./store";
import { NOIR } from "./data";
import { FONT } from "./fonts";

/* ---------------- Janela com cidade noir P&B e chuva ---------------- */

function CityTexture() {
  return useTexture("city-noir", 1024, 420, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#09090c");
    sky.addColorStop(1, "#2a2a30");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = "rgba(210,210,220,0.07)";
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h * 0.4, 80 + Math.random() * 120, 18, 0, 0, Math.PI * 2);
      g.fill();
    }
    const layer = (color: string, base: number, minH: number, maxH: number, lit: number) => {
      let x = -20;
      while (x < w) {
        const bw = 40 + Math.random() * 70;
        const bh = minH + Math.random() * (maxH - minH);
        g.fillStyle = color;
        g.fillRect(x, h - base - bh, bw, bh + base);
        if (Math.random() > 0.6) {
          g.beginPath();
          g.moveTo(x + bw * 0.2, h - base - bh);
          g.lineTo(x + bw / 2, h - base - bh - 30 - Math.random() * 40);
          g.lineTo(x + bw * 0.8, h - base - bh);
          g.fill();
        }
        for (let wy = h - base - bh + 10; wy < h - 10; wy += 16) {
          for (let wx = x + 6; wx < x + bw - 8; wx += 12) {
            if (Math.random() < lit) {
              g.fillStyle = Math.random() > 0.3 ? "#dcdce0" : "#b2b2b8";
              g.fillRect(wx, wy, 5, 7);
            }
          }
        }
        x += bw + Math.random() * 8;
      }
    };
    layer("#1c1c20", 0, 160, 300, 0.08);
    layer("#0e0e11", 0, 60, 190, 0.16);

    // Pequeno letreiro neon vermelho distante na chuva (referência da pág. 2 do Moodboard)
    g.save();
    g.strokeStyle = NOIR.red;
    g.shadowColor = NOIR.red;
    g.shadowBlur = 10;
    g.lineWidth = 3;
    g.strokeRect(726, 206, 28, 16);
    g.beginPath();
    g.moveTo(731, 214);
    g.lineTo(748, 214);
    g.lineTo(743, 209);
    g.moveTo(748, 214);
    g.lineTo(743, 219);
    g.stroke();
    g.restore();

    speckle(g, w, h, 0.05, 3000);
  });
}

function Rain({ w, h }: { w: number; h: number }) {
  const count = 160;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const drops = useMemo(() => {
    const r = makeRng(Math.round(w * 1000) + 3);
    return Array.from({ length: count }, () => ({ x: (r() - 0.5) * w, y: r() * h, v: 2.6 + r() * 1.6 }));
  }, [w, h]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#d4d4da", transparent: true, opacity: 0.52, depthWrite: false }), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    drops.forEach((d, i) => {
      d.y -= d.v * dt;
      d.x -= d.v * dt * 0.22;
      if (d.y < 0) {
        d.y = h;
        d.x = (Math.random() - 0.5) * w;
      }
      if (d.x < -w / 2) d.x += w;
      dummy.position.set(d.x, d.y - h / 2, 0);
      dummy.rotation.set(0, 0, -0.22);
      dummy.scale.set(0.008, 0.16, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[GEO.plane, mat, count]} raycast={() => null} />;
}

function Blinds({ x, w }: { x: number; w: number }) {
  return (
    <group position={[x, 3.38, 0.14]}>
      {Array.from({ length: 9 }, (_, i) => (
        <P key={i} p={[0, 0.42 - i * 0.085, 0]} r={[0.35, 0, 0]} s={[w, 0.075, 0.03]} c={i % 2 ? "#9a9aa0" : "#b0b0b6"} line={0.008} />
      ))}
      <P p={[0, 0.5, 0]} s={[w + 0.06, 0.08, 0.08]} c="#2a2a2f" line={0.012} />
      {[-w * 0.35, w * 0.35].map((cx) => (
        <group key={cx} position={[cx, -0.2, 0.05]}>
          <P geo="cyl8" p={[0, 0, 0]} s={[0.006, 0.6, 0.006]} c="#161619" noLine />
          <P geo="cone" p={[0, -0.33, 0]} r={[Math.PI, 0, 0]} s={[0.025, 0.06, 0.025]} c="#161619" line={0.006} />
        </group>
      ))}
    </group>
  );
}

function Window() {
  const city = CityTexture();
  const W = 2.75;
  const xs = [-1.45, 1.45];
  return (
    <group>
      <P geo="plane" p={[0, 2.7, 0.012]} s={[5.8, 2.3, 1]} map={city} c="#ffffff" noLine emissive="#000000" />
      {xs.map((x) => (
        <group key={x} position={[x, 2.7, 0.03]}>
          <Rain w={W - 0.1} h={2.2} />
        </group>
      ))}
      <P p={[0, 3.9, 0.08]} s={[6.1, 0.14, 0.18]} c="#1e1e22" />
      <P p={[0, 1.5, 0.12]} s={[6.2, 0.1, 0.3]} c="#1e1e22" />
      <P p={[-2.98, 2.7, 0.08]} s={[0.14, 2.5, 0.18]} c="#1e1e22" />
      <P p={[2.98, 2.7, 0.08]} s={[0.14, 2.5, 0.18]} c="#1e1e22" />
      <P p={[0, 2.7, 0.08]} s={[0.16, 2.5, 0.18]} c="#1e1e22" />
      {xs.map((x) => (
        <group key={x}>
          <P p={[x, 2.7, 0.06]} s={[0.04, 2.3, 0.04]} c="#141417" noLine />
          <Blinds x={x} w={W} />
        </group>
      ))}
    </group>
  );
}

/* ---------------- Máquina de escrever (deixar um recado) ---------------- */

const TW_X = 1.2;
const TW_Z = 0.85;

function Typewriter() {
  const draft = useRoom((s) => s.draft);
  const notes = useRoom((s) => s.notes);
  const last = notes[notes.length - 1]?.text ?? "";
  const shown = draft || last;
  const paper = useLiveTexture(
    256,
    300,
    (g, w, h) => {
      g.fillStyle = "#f0f0ec";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 0.04, 800);
      // tarja vermelha: elemento interativo
      g.fillStyle = NOIR.red;
      g.fillRect(0, 0, w, 14);
      g.fillStyle = "#111113";
      g.font = `20px ${FONT.type}`;
      g.fillText("RECADO P/ OS MODS:", 14, 50);
      g.font = `25px ${FONT.type}`;
      if (shown) {
        const lines = wrapLines(g, shown, w - 28).slice(-7);
        lines.forEach((l, i) => g.fillText(l, 14, 92 + i * 30));
        if (draft) g.fillText("_", 14 + g.measureText(lines[lines.length - 1] ?? "").width + 2, 92 + (lines.length - 1) * 30);
      } else {
        g.fillStyle = "rgba(17,17,19,0.45)";
        g.fillText("Bata aqui…", 14, 92);
      }
    },
    `${draft}|${last}`,
  );
  const keys = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) out.push([-0.28 + k * 0.07 + r * 0.02, 0.15 + r * 0.035, 0.2 - r * 0.07]);
    return out;
  }, []);
  return (
    <>
      <FloatingLabel id="maquina" p={[TW_X + 0.1, 2.3, TW_Z]} scale={0.9} />
      <Hotspot id="maquina" at={[TW_X, 1.3, TW_Z]}>
        <group position={[TW_X, 1.06, TW_Z]} rotation={[0, -0.12, 0]}>
          <P p={[0, 0.09, 0]} s={[0.82, 0.18, 0.55]} c="#1e1e22" line={0.016} />
          <P p={[0, 0.145, 0.278]} s={[0.74, 0.028, 0.01]} c={NOIR.red} noLine />
          <P p={[0, 0.17, 0.12]} r={[0.35, 0, 0]} s={[0.76, 0.06, 0.3]} c="#2b2b30" line={0.012} />
          {keys.map((k, i) => (
            <P key={i} geo="cyl" p={k} s={[0.026, 0.03, 0.026]} c={i === 8 || i === 26 ? NOIR.red : i === 0 ? NOIR.yellow : "#ededeb"} line={0.006} />
          ))}
          <P geo="cyl" p={[-0.24, 0.26, -0.04]} s={[0.07, 0.02, 0.07]} c={NOIR.red} line={0.006} />
          <P geo="cyl" p={[0.24, 0.26, -0.04]} s={[0.07, 0.02, 0.07]} c={NOIR.red} line={0.006} />
          <P p={[0, 0.25, -0.16]} s={[0.92, 0.14, 0.2]} c="#1e1e22" line={0.014} />
          <P geo="cyl" p={[0, 0.33, -0.17]} r={[0, 0, Math.PI / 2]} s={[0.07, 1.02, 0.07]} c="#111113" line={0.012} />
          <P geo="cyl8" p={[0.56, 0.38, -0.1]} r={[0, 0, Math.PI / 2]} s={[0.012, 0.16, 0.012]} c={NOIR.yellow} line={0.006} />
          <P geo="plane" p={[0, 0.58, -0.2]} r={[-0.18, 0, 0]} s={[0.58, 0.62, 1]} map={paper} c="#ffffff" side={THREE.DoubleSide} line={0.008} />
        </group>
      </Hotspot>
    </>
  );
}

/* ---------------- Telefone de disco carmim (escolher o canal) ---------------- */

const PH_X = -1.35;
const PH_Z = 0.85;

function ChannelPlate() {
  const channel = useRoom((s) => s.channel);
  const tex = useLiveTexture(
    300,
    110,
    (g, w, h) => {
      g.fillStyle = "#e8e8e4";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 0.04, 400);
      g.fillStyle = NOIR.red;
      g.fillRect(0, 0, 10, h);
      g.fillStyle = "rgba(17,17,19,0.6)";
      g.font = `15px ${FONT.type}`;
      g.fillText("CANAL DA LIVE", 24, 30);
      g.fillStyle = "#111113";
      g.font = `26px ${FONT.type}`;
      const text = channel ? `twitch.tv/${channel}` : "twitch.tv/______";
      g.fillText(text.length > 19 ? `${text.slice(0, 18)}…` : text, 24, 78);
    },
    channel,
  );
  return (
    <group position={[PH_X + 0.02, 1.06, PH_Z + 0.34]} rotation={[0, 0.1, 0]}>
      <P p={[0, 0.03, -0.03]} s={[0.5, 0.03, 0.1]} c="#1c1c20" line={0.008} />
      <P p={[0, 0.115, 0]} r={[-0.08, 0, 0]} s={[0.5, 0.17, 0.014]} c="#2a2a2f" line={0.008} />
      <P geo="plane" p={[0, 0.115, 0.009]} r={[-0.08, 0, 0]} s={[0.46, 0.13, 1]} map={tex} c="#ffffff" noLine />
    </group>
  );
}

function Phone() {
  const dial = useTexture("dial-noir", 128, 128, (g, w, h) => {
    g.fillStyle = "#f0f0ed";
    g.beginPath();
    g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#161619";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + 0.5 + i * 0.5;
      g.beginPath();
      g.arc(w / 2 + Math.cos(a) * 42, h / 2 + Math.sin(a) * 42, 10, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = NOIR.red;
    g.beginPath();
    g.arc(w / 2, h / 2, 18, 0, Math.PI * 2);
    g.fill();
  });
  return (
    <>
      <FloatingLabel id="telefone" p={[PH_X, 1.95, PH_Z]} scale={0.85} />
      <Hotspot id="telefone" at={[PH_X, 1.2, PH_Z]}>
        <group>
          <group position={[PH_X, 1.06, PH_Z]} rotation={[0, 0.15, 0]}>
            <P p={[0, 0.07, 0]} s={[0.46, 0.14, 0.38]} c={NOIR.redDark} line={0.016} />
            <P p={[0, 0.17, -0.02]} r={[0.25, 0, 0]} s={[0.38, 0.1, 0.3]} c={NOIR.red} line={0.014} />
            <P geo="cyl" p={[0, 0.23, 0.07]} r={[Math.PI / 2 - 0.5, 0, 0]} s={[0.12, 0.02, 0.12]} c="#f0f0ed" map={dial} line={0.008} />
            <group position={[0, 0.33, -0.06]}>
              <P geo="cyl" r={[0, 0, Math.PI / 2]} s={[0.035, 0.46, 0.035]} c={NOIR.red} line={0.01} />
              <P geo="sphere" p={[-0.25, -0.02, 0]} s={[0.07, 0.05, 0.09]} c={NOIR.redDark} line={0.01} />
              <P geo="sphere" p={[0.25, -0.02, 0]} s={[0.07, 0.05, 0.09]} c={NOIR.redDark} line={0.01} />
            </group>
            {[0, 1, 2, 3, 4].map((i) => (
              <P key={i} geo="torus" p={[-0.3 - i * 0.05, 0.04, 0.1 + (i % 2) * 0.03]} r={[Math.PI / 2, 0, 0]} s={0.03} c="#1a1a1d" noLine />
            ))}
          </group>
          <ChannelPlate />
        </group>
      </Hotspot>
    </>
  );
}

/* ---------------- Escrivaninha de madeira escura, de dois gaveteiros ---------------- */

function Pedestal({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0.85]}>
      <P p={[0, 0.49, 0]} s={[1.15, 0.98, 1.1]} c="#242428" />
      <P p={[0, 0.03, 0.02]} s={[1.19, 0.06, 1.14]} c="#161619" line={0.01} />
      {[0, 1, 2].map((i) => (
        <group key={i}>
          <P p={[0, 0.82 - i * 0.3, 0.56]} s={[1.0, 0.25, 0.04]} c="#2f2f35" line={0.012} />
          <Handle p={[0, 0.82 - i * 0.3, 0.61]} w={0.3} />
        </group>
      ))}
    </group>
  );
}

function Desk() {
  return (
    <group>
      <P p={[0, 1.0, 0.82]} s={[4.7, 0.12, 1.3]} c="#34343a" line={0.022} />
      <P p={[0, 1.0, 1.485]} s={[4.74, 0.15, 0.04]} c="#28282d" line={0.012} />
      {/* mata-borrão de couro */}
      <P p={[0, 1.063, 0.9]} s={[3.1, 0.012, 0.84]} c="#17171b" line={0.008} />
      <P p={[0, 0.5, 0.3]} s={[2.4, 0.95, 0.05]} c="#1c1c20" noLine />
      <Pedestal x={-1.75} />
      <Pedestal x={1.75} />
      {/* porta-lápis */}
      <group position={[-0.62, 1.06, 0.45]}>
        <P geo="cyl" p={[0, 0.11, 0]} s={[0.09, 0.22, 0.09]} c="#26262a" />
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[Math.cos(i * 1.6) * 0.04, 0.3, Math.sin(i * 1.6) * 0.04]} rotation={[Math.sin(i) * 0.15, 0, Math.cos(i) * 0.15]}>
            <P geo="cyl8" s={[0.014, 0.26, 0.014]} c={i === 0 ? NOIR.yellowDark : "#727278"} line={0.006} />
            <P geo="cone" p={[0, 0.15, 0]} s={[0.014, 0.04, 0.014]} c="#d8d8dc" line={0.005} />
          </group>
        ))}
      </group>
      <Mug p={[-2.0, 1.06, 0.55]} />
      {/* livros empilhados (um deles dourado, quebrando o P&B) */}
      <group position={[2.0, 1.06, 1.12]}>
        <P p={[0, 0.05, 0]} s={[0.5, 0.1, 0.36]} c="#36363c" />
        <P p={[0.02, 0.14, 0]} r={[0, 0.1, 0]} s={[0.46, 0.08, 0.33]} c={NOIR.yellowDark} />
        <P p={[-0.01, 0.21, 0]} r={[0, -0.08, 0]} s={[0.42, 0.06, 0.3]} c="#222226" />
      </group>
      {/* folhas soltas */}
      <P p={[-1.95, 1.07, 1.2]} r={[0, 0.25, 0]} s={[0.46, 0.008, 0.34]} c="#ddddda" line={0.006} />
      <P p={[-1.9, 1.077, 1.18]} r={[0, -0.1, 0]} s={[0.4, 0.008, 0.3]} c="#ecece8" line={0.006} />
    </group>
  );
}

/* ---------------- Abajur de mesa Noir (ilumina a máquina de escrever) ---------------- */

function DeskLamp() {
  return (
    <group position={[2.05, 1.06, 0.45]}>
      <P geo="cyl" p={[0, 0.03, 0]} s={[0.2, 0.06, 0.2]} c="#1f1f23" />
      <P geo="cyl8" p={[0.04, 0.36, 0]} r={[0, 0, -0.25]} s={[0.025, 0.66, 0.025]} c="#1f1f23" line={0.01} />
      <P geo="sphere" p={[0.12, 0.68, 0]} s={0.045} c="#1f1f23" line={0.01} />
      <P geo="cyl8" p={[-0.12, 0.78, 0.05]} r={[0, 0, 1.15]} s={[0.022, 0.55, 0.022]} c="#1f1f23" line={0.01} />
      <group position={[-0.38, 0.82, 0.08]} rotation={[0.15, 0, -0.55]}>
        <P geo="cone" p={[0, -0.05, 0]} s={[0.22, 0.28, 0.22]} c="#1a1a1e" side={THREE.DoubleSide} />
        <P geo="sphere" p={[0, -0.16, 0]} s={0.075} c="#f6f6f2" emissive="#e8e8e2" noLine />
        <LightCone p={[0, -0.18, 0]} radius={0.95} height={1.4} opacity={0.12} />
      </group>
      <pointLight position={[-0.5, 0.5, 0.25]} intensity={6.5} distance={4.5} decay={1.6} color="#f2f2ee" />
    </group>
  );
}

/* ---------------- Quadros do fundo ---------------- */

function Picture({ p, w = 0.95, h = 0.85, kind }: { p: [number, number, number]; w?: number; h?: number; kind: "tower" | "bridge" }) {
  const art = useTexture(`pic-noir-${kind}`, 256, 230, (g, W, H) => {
    g.fillStyle = "#e0e0de";
    g.fillRect(0, 0, W, H);
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#b8b8be");
    sky.addColorStop(1, "#6c6c72");
    g.fillStyle = sky;
    g.fillRect(24, 24, W - 48, H - 48);
    g.fillStyle = "#1f1f23";
    if (kind === "tower") {
      g.fillRect(100, 80, 56, 130);
      g.beginPath();
      g.moveTo(96, 80);
      g.lineTo(128, 34);
      g.lineTo(160, 80);
      g.fill();
      g.fillRect(48, 140, 40, 70);
      g.fillRect(170, 130, 40, 80);
    } else {
      g.fillRect(24, 150, W - 48, 10);
      for (const x of [70, 180]) g.fillRect(x, 90, 10, 90);
      g.strokeStyle = "#1f1f23";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(24, 150);
      g.quadraticCurveTo(75, 80, 125, 140);
      g.quadraticCurveTo(185, 80, W - 24, 150);
      g.stroke();
      g.fillStyle = "#48484e";
      g.fillRect(24, 165, W - 48, H - 189);
    }
    speckle(g, W, H, 0.08, 1500);
  });
  return (
    <group position={p}>
      <P s={[w, h, 0.06]} c="#222226" />
      <P geo="plane" p={[0, 0, 0.035]} s={[w - 0.12, h - 0.12, 1]} map={art} c="#ffffff" noLine />
    </group>
  );
}

export { Picture };

export default function WallMesa() {
  return (
    <group>
      <Window />
      <LightSlats p={[0.4, 0.04, 2.5]} />
      <Desk />
      <Phone />
      <CaseFolder x={0} z={1.14} />
      <Typewriter />
      <DeskLamp />
      <WoodChair p={[-3.05, 0, 1.75]} ry={0.55} />

      {/* esquerda: estação de rádio sob o mapa-múndi */}
      <RadioStation x={-4.1} z={0.5} />
      <WorldMap p={[-4.1, 2.95, 0.05]} />
      <FilingCabinet p={[-5.45, 0, 0]} drawers={3} h={1.6} w={1.0} />
      <Fedora p={[-5.45, 1.62, 0.36]} r={[0, 0.4, 0]} />
      <HangingPlant p={[-5.5, 3.7, 0.1]} vines={6} length={1.7} />

      {/* direita: a TV dos campeonatos e os quadros */}
      <TvCorner x={4.05} z={0.5} />
      <Picture p={[3.6, 3.25, 0.05]} kind="tower" />
      <Picture p={[4.65, 3.1, 0.05]} kind="bridge" w={0.8} h={0.9} />
      <FilingCabinet p={[5.4, 0, 0]} drawers={4} h={2.6} w={1.0} />
      <P p={[5.4, 2.78, 0.4]} s={[0.8, 0.36, 0.55]} c="#8c8c92" />
      <P p={[5.4, 2.8, 0.68]} s={[0.3, 0.08, 0.01]} c="#e8e8e6" line={0.006} />

      {/* chão: caixas, cesto e papéis soltos */}
      <BoxStack p={[-4.85, 0, 2.15]} ry={0.25} />
      <CardboardBox p={[5.35, 0, 1.3]} ry={-0.3} s={[0.7, 0.5, 0.52]} c="#919197" />
      <Bin p={[2.75, 0, 1.3]} />
      <FloorSheets
        items={[
          [-1.0, 2.5, 0.4],
          [-0.6, 2.7, -0.3],
          [2.0, 2.6, 0.2],
          [3.4, 2.1, -0.5],
        ]}
      />
    </group>
  );
}
