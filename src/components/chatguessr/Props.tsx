"use client";

/* Adereços do escritório Noir (inspirados na referência 3D): caixas de papelão,
   cesto, cadeira de madeira, chapéu, mapa-múndi com fio vermelho, papéis no chão
   e as faixas de luz que a persiana joga no piso. Nada aqui é clicável. */

import { useMemo } from "react";
import * as THREE from "three";
import { GEO, P, Steam, useTexture, speckle, type V3 } from "./kit";
import { NOIR } from "./data";

/* ---------------- Caixas de papelão ---------------- */

export function CardboardBox({ p, ry = 0, s = [0.62, 0.46, 0.5], c = "#8d8d93", open = false }: { p: V3; ry?: number; s?: V3; c?: string; open?: boolean }) {
  const [w, h, d] = s;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <P p={[0, h / 2, 0]} s={s} c={c} line={0.014} />
      {/* fita e etiqueta */}
      <P p={[0, h + 0.002, 0]} s={[0.07, 0.004, d + 0.004]} c="#b9b9bf" noLine />
      <P geo="plane" p={[w * 0.18, h * 0.55, d / 2 + 0.003]} s={[w * 0.34, h * 0.3, 1]} c="#e6e6e4" line={0.005} />
      {open ? (
        <>
          <P p={[-w / 2 - 0.05, h + 0.06, 0]} r={[0, 0, 0.9]} s={[0.04, w * 0.55, d]} c={c} line={0.01} />
          <P p={[w / 2 + 0.05, h + 0.06, 0]} r={[0, 0, -0.9]} s={[0.04, w * 0.55, d]} c={c} line={0.01} />
          <P p={[0, h - 0.02, 0]} s={[w - 0.08, 0.02, d - 0.08]} c="#121214" noLine />
          {[0, 1, 2].map((i) => (
            <P key={i} p={[-0.12 + i * 0.12, h + 0.02, 0]} r={[0.2, i * 0.3, 0.1]} s={[0.1, 0.012, 0.3]} c="#e4e4e2" line={0.005} />
          ))}
        </>
      ) : (
        <>
          <P p={[-w / 4, h + 0.008, 0]} s={[w / 2 - 0.01, 0.014, d]} c={c} line={0.01} />
          <P p={[w / 4, h + 0.008, 0]} s={[w / 2 - 0.01, 0.014, d]} c={c} line={0.01} />
        </>
      )}
    </group>
  );
}

/** Pilha de caixas de tamanhos diferentes, como na referência. */
export function BoxStack({ p, ry = 0, flip = 1 }: { p: V3; ry?: number; flip?: 1 | -1 }) {
  return (
    <group position={p} rotation={[0, ry, 0]} scale={[flip, 1, 1]}>
      <CardboardBox p={[0, 0, 0]} s={[0.78, 0.5, 0.56]} />
      <CardboardBox p={[0.04, 0.5, 0.02]} ry={0.18} s={[0.6, 0.38, 0.46]} c="#9a9aa0" />
      <CardboardBox p={[-0.62, 0, 0.08]} ry={-0.2} s={[0.5, 0.34, 0.42]} c="#85858b" open />
    </group>
  );
}

/* ---------------- Cesto de papel ---------------- */

export function Bin({ p }: { p: V3 }) {
  const body = useMemo(() => new THREE.CylinderGeometry(0.2, 0.15, 0.5, 18, 1, true), []);
  return (
    <group position={p}>
      <P geo={body} p={[0, 0.25, 0]} c="#3a3a40" side={THREE.DoubleSide} line={0.014} />
      <P geo="cyl" p={[0, 0.02, 0]} s={[0.15, 0.04, 0.15]} c="#1c1c20" line={0.008} />
      <P geo="torus" p={[0, 0.5, 0]} r={[Math.PI / 2, 0, 0]} s={0.2} c="#505058" line={0.008} />
      {[
        [0.04, 0.54, 0.02, 0.085],
        [-0.07, 0.52, -0.05, 0.07],
        [0.0, 0.58, -0.08, 0.075],
      ].map(([x, y, z, r], i) => (
        <P key={i} geo="sphere" p={[x, y, z]} s={[r, r * 0.9, r]} c="#e6e6e4" line={0.006} />
      ))}
    </group>
  );
}

/* ---------------- Papéis soltos no chão ---------------- */

export function FloorSheets({ items }: { items: [number, number, number][] }) {
  return (
    <group>
      {items.map(([x, z, r], i) => (
        <P key={i} geo="plane" p={[x, 0.034 + i * 0.001, z]} r={[-Math.PI / 2, 0, r]} s={[0.5, 0.36, 1]} c={i % 2 ? "#dededc" : "#e8e8e6"} line={0.006} />
      ))}
    </group>
  );
}

/* ---------------- Cadeira de madeira de espaldar ripado ---------------- */

export function WoodChair({ p, ry = 0 }: { p: V3; ry?: number }) {
  const wood = "#2c2c31";
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <P p={[0, 0.5, 0]} s={[0.62, 0.06, 0.58]} c="#3a3a40" line={0.016} />
      {(
        [
          [-0.27, -0.25],
          [0.27, -0.25],
          [-0.27, 0.25],
          [0.27, 0.25],
        ] as const
      ).map(([x, z], i) => (
        <P key={i} geo="cyl8" p={[x, 0.24, z]} s={[0.03, 0.48, 0.03]} c="#1f1f23" line={0.01} />
      ))}
      <P p={[0, 0.34, 0.27]} s={[0.54, 0.03, 0.03]} c="#1f1f23" line={0.006} />
      <P p={[0, 0.34, -0.27]} s={[0.54, 0.03, 0.03]} c="#1f1f23" line={0.006} />
      <group position={[0, 0, 0.27]}>
        {[-0.27, 0.27].map((x) => (
          <P key={x} geo="cyl8" p={[x, 0.95, 0]} s={[0.03, 0.9, 0.03]} c="#1f1f23" line={0.01} />
        ))}
        <P p={[0, 1.37, 0]} s={[0.62, 0.08, 0.05]} c={wood} line={0.014} />
        {[-0.18, -0.06, 0.06, 0.18].map((x) => (
          <P key={x} p={[x, 1.05, 0]} s={[0.07, 0.5, 0.03]} c={wood} line={0.008} />
        ))}
      </group>
    </group>
  );
}

/* ---------------- Chapéu fedora (enfeite) ---------------- */

export function Fedora({ p, r = [0, 0, 0], scale = 1 }: { p: V3; r?: V3; scale?: number }) {
  const crown = useMemo(() => new THREE.CylinderGeometry(0.17, 0.23, 0.26, 22), []);
  return (
    <group position={p} rotation={r} scale={scale}>
      <P geo="cyl" p={[0, 0.015, 0]} s={[0.46, 0.03, 0.4]} c="#2a2a30" line={0.014} />
      <P geo={crown} p={[0, 0.16, 0]} c="#323238" line={0.014} />
      <P geo="cyl" p={[0, 0.07, 0]} s={[0.236, 0.062, 0.236]} c={NOIR.red} line={0.008} />
      <P p={[0, 0.29, 0]} s={[0.22, 0.03, 0.06]} c="#1e1e23" noLine />
    </group>
  );
}

/* ---------------- Caneca com vapor ---------------- */

export function Mug({ p }: { p: V3 }) {
  return (
    <group position={p}>
      <P geo="cyl" p={[0, 0.1, 0]} s={[0.08, 0.2, 0.08]} c="#e2e2e0" />
      <P geo="torus" p={[0.09, 0.1, 0]} s={0.05} c="#e2e2e0" line={0.006} />
      <P geo="cyl" p={[0, 0.195, 0]} s={[0.068, 0.01, 0.068]} c="#18181b" noLine />
      <Steam p={[0, 0.25, 0]} />
    </group>
  );
}

/* ---------------- Mapa-múndi com alfinetes e fio vermelho (a Twitch conecta o mundo) ---------------- */

export function WorldMap({ p, w = 1.7, h = 1.0 }: { p: V3; w?: number; h?: number }) {
  const tex = useTexture("world-map-noir", 512, 300, (g, W, H) => {
    g.fillStyle = "#cfcfd2";
    g.fillRect(0, 0, W, H);
    speckle(g, W, H, 0.05, 1800);
    g.strokeStyle = "rgba(30,30,34,0.22)";
    g.lineWidth = 1;
    for (let x = 0; x < W; x += 32) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    for (let y = 0; y < H; y += 32) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    const land: [number, number][][] = [
      [[40, 50], [110, 30], [170, 45], [190, 80], [165, 110], [150, 135], [125, 140], [110, 115], [70, 105], [45, 80]],
      [[200, 25], [235, 20], [240, 45], [215, 55]],
      [[150, 150], [190, 150], [215, 180], [200, 230], [175, 275], [160, 250], [155, 200]],
      [[255, 55], [300, 45], [320, 65], [300, 85], [270, 90], [255, 75]],
      [[260, 100], [310, 100], [335, 140], [320, 200], [295, 230], [275, 190], [255, 140]],
      [[320, 45], [400, 35], [470, 55], [480, 90], [440, 120], [400, 140], [360, 125], [330, 95]],
      [[385, 135], [410, 135], [400, 172]],
      [[430, 200], [480, 195], [490, 225], [450, 235]],
    ];
    g.fillStyle = "#2c2c32";
    land.forEach((poly) => {
      g.beginPath();
      poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    });
    // fio vermelho ligando os canais pelo mundo
    const pins: [number, number][] = [[110, 80], [180, 205], [285, 72], [420, 82], [455, 215]];
    g.strokeStyle = NOIR.red;
    g.lineWidth = 2.4;
    g.beginPath();
    pins.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    pins.forEach(([x, y]) => {
      g.fillStyle = NOIR.redDark;
      g.beginPath();
      g.arc(x, y, 7, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ff5a5f";
      g.beginPath();
      g.arc(x - 2, y - 2, 2.6, 0, Math.PI * 2);
      g.fill();
    });
  });
  return (
    <group position={p}>
      <P s={[w + 0.12, h + 0.12, 0.06]} c="#222226" />
      <P geo="plane" p={[0, 0, 0.035]} s={[w, h, 1]} map={tex} c="#ffffff" noLine />
    </group>
  );
}

/* ---------------- Faixas de luz da persiana no piso ---------------- */

export function LightSlats({ p, ry = 0.28, w = 3.4, d = 3.2 }: { p: V3; ry?: number; w?: number; d?: number }) {
  const tex = useTexture("slats-noir", 128, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let y = 8; y < H; y += 32) {
      const grad = g.createLinearGradient(0, y, 0, y + 16);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(0.5, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, y, W, 16);
    }
  });
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [tex],
  );
  return <mesh geometry={GEO.plane} material={mat} position={p} rotation={[-Math.PI / 2, 0, ry]} scale={[w, d, 1]} raycast={() => null} />;
}
