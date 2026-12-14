"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { P, speckle, useTexture } from "./kit";
import { NOIR, ROOM, WALL_TRANSFORM, WALL_YAW, hotspotById, type WallId } from "./data";
import { useRoom } from "./store";
import WallMesa from "./WallMesa";
import WallEstante from "./WallEstante";
import WallQuadro from "./WallQuadro";
import { FONT } from "./fonts";

const H = 5;
const EYE = 2.15;

/* ---------------- Câmera: gira entre paredes e aproxima nos objetos ---------------- */

function wallToWorld(wall: WallId, local: [number, number, number], out = new THREE.Vector3()) {
  const t = WALL_TRANSFORM[wall];
  out.set(local[0], local[1], local[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), t.rotY);
  return out.add(new THREE.Vector3(...t.position));
}

function Rig() {
  const pos = useRef(new THREE.Vector3(0, EYE, 0));
  const look = useRef(new THREE.Vector3(0, EYE, -ROOM));
  const yaw = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const temps = useRef({ p: new THREE.Vector3(), l: new THREE.Vector3(), n: new THREE.Vector3(), side: new THREE.Vector3() });

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((state, dt) => {
    const tmp = temps.current;
    const size = state.size;
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    // Mostra a parede inteira na largura (~80°), sem distorcer demais no celular.
    const vfov = THREE.MathUtils.clamp((2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(41)) / aspect) * 180) / Math.PI, 42, 70);
    if (Math.abs(cam.fov - vfov) > 0.01) {
      cam.fov = vfov;
      cam.updateProjectionMatrix();
    }

    const { wall, focus, drag } = useRoom.getState();
    const k = 1 - Math.pow(0.0025, dt);
    const px = pointer.current.x;
    const py = pointer.current.y;

    if (focus) {
      const h = hotspotById(focus);
      const t = WALL_TRANSFORM[h.wall];
      wallToWorld(h.wall, h.focus, tmp.l);
      tmp.n.set(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), t.rotY);
      tmp.side.set(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), t.rotY);
      // Em telas largas o painel fica à direita: desloca a câmera para a direita.
      const shift = aspect > 1.1 ? h.shift ?? 0 : 0;
      tmp.p.copy(tmp.l).addScaledVector(tmp.n, h.distance).addScaledVector(tmp.side, shift);
      tmp.p.y = h.focus[1] + 0.45;
      tmp.l.addScaledVector(tmp.side, shift);
      tmp.p.x += px * 0.06;
      tmp.p.y -= py * 0.04;
      // Sincroniza o giro para não "voltar" de lado ao sair do foco.
      yaw.current = WALL_YAW[h.wall];
    } else {
      // Caminho mais curto até o ângulo da parede.
      let target = WALL_YAW[wall] + drag;
      while (target - yaw.current > Math.PI) target -= Math.PI * 2;
      while (target - yaw.current < -Math.PI) target += Math.PI * 2;
      yaw.current += (target - yaw.current) * k;
      const a = yaw.current - px * 0.05;
      tmp.p.set(0, EYE - py * 0.05, 0.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw.current);
      tmp.p.y = EYE - py * 0.05;
      tmp.l.set(-Math.sin(a) * ROOM, EYE - 0.15 - py * 0.12, -Math.cos(a) * ROOM);
    }

    pos.current.lerp(tmp.p, focus ? k * 0.9 : k * 1.4 > 1 ? 1 : k * 1.4);
    look.current.lerp(tmp.l, k * 1.4 > 1 ? 1 : k * 1.4);
    cam.position.copy(pos.current);
    cam.lookAt(look.current);
  });

  return null;
}

/* ---------------- Casca da sala Noir P&B: piso, teto, paredes com lambri ---------------- */

function useShellTextures() {
  const wallTex = useTexture("wall-noir", 512, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#1d1d20");
    grad.addColorStop(1, "#323236");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    // Listras sutis de papel de parede noir (como na referência do Moodboard)
    for (let x = 0; x < w; x += 28) {
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(x, 0, 10, h);
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${Math.random() > 0.5 ? "255,255,255" : "0,0,0"},0.03)`;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 0, Math.PI * 2);
      g.fill();
    }
    speckle(g, w, h, 0.06, 6000);
  });
  const woodTex = useTexture(
    "wainscot-noir",
    512,
    256,
    (g, w, h) => {
      g.fillStyle = "#202024";
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 42) {
        g.fillStyle = "#101013";
        g.fillRect(x, 0, 4, h);
        g.fillStyle = "rgba(255,255,255,0.05)";
        g.fillRect(x + 5, 0, 6, h);
        for (let k = 0; k < 4; k++) {
          g.strokeStyle = "rgba(0,0,0,0.32)";
          g.beginPath();
          const xx = x + 10 + Math.random() * 28;
          g.moveTo(xx, 0);
          g.bezierCurveTo(xx + 4, h * 0.3, xx - 4, h * 0.7, xx + 2, h);
          g.stroke();
        }
      }
      speckle(g, w, h, 0.05, 2500);
    },
    [3, 1],
  );
  const floorTex = useTexture(
    "floor-noir",
    512,
    512,
    (g, w, h) => {
      g.fillStyle = "#26262a";
      g.fillRect(0, 0, w, h);
      const ph = 48;
      for (let y = 0; y < h; y += ph) {
        const off = (y / ph) % 2 ? 0 : 140;
        const v = Math.round(Math.random() * 20);
        g.fillStyle = `rgba(${v},${v},${v},0.16)`;
        g.fillRect(0, y, w, ph);
        g.fillStyle = "#0f0f12";
        g.fillRect(0, y, w, 4);
        for (let x = off; x < w + 300; x += 300) g.fillRect(x % w, y, 4, ph);
        g.strokeStyle = "rgba(0,0,0,0.28)";
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          const yy = y + 10 + Math.random() * 30;
          g.moveTo(0, yy);
          g.bezierCurveTo(w * 0.3, yy + 5, w * 0.6, yy - 5, w, yy + 2);
          g.stroke();
        }
      }
      speckle(g, w, h, 0.06, 4000);
    },
    [3, 3],
  );
  const rugTex = useTexture("rug-noir", 512, 256, (g, w, h) => {
    g.fillStyle = "#2c2c30";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#161619";
    g.lineWidth = 16;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = "#7e7e85";
    g.lineWidth = 4;
    g.strokeRect(30, 30, w - 60, h - 60);
    for (let x = 60; x < w - 50; x += 36) {
      const y = h / 2;
      g.fillStyle = (x / 36) % 2 < 1 ? "#7e7e85" : "#1c1c20";
      g.beginPath();
      g.moveTo(x, y - 30);
      g.lineTo(x + 16, y);
      g.lineTo(x, y + 30);
      g.lineTo(x - 16, y);
      g.fill();
    }
    g.fillStyle = "#5a5a60";
    for (let x = 50; x < w - 40; x += 18) {
      g.fillRect(x, 48, 8, 8);
      g.fillRect(x, h - 56, 8, 8);
    }
    speckle(g, w, h, 0.08, 3000);
  });
  return { wallTex, woodTex, floorTex, rugTex };
}

function WallShell({ wall, tex, children }: { wall: WallId; tex: ReturnType<typeof useShellTextures>; children?: React.ReactNode }) {
  const t = WALL_TRANSFORM[wall];
  return (
    <group position={t.position} rotation={[0, t.rotY, 0]}>
      <P geo="plane" p={[0, H / 2, 0]} s={[ROOM * 2, H, 1]} map={tex.wallTex} c="#ffffff" noLine />
      <P p={[0, 0.72, 0.03]} s={[ROOM * 2, 1.44, 0.06]} map={tex.woodTex} c="#ffffff" noLine />
      <P p={[0, 1.47, 0.07]} s={[ROOM * 2, 0.07, 0.1]} c="#18181b" line={0.012} />
      <P p={[0, 0.06, 0.08]} s={[ROOM * 2, 0.12, 0.06]} c="#121215" noLine />
      <P p={[0, H - 0.08, 0.07]} s={[ROOM * 2, 0.16, 0.12]} c="#16161a" line={0.012} />
      {children}
    </group>
  );
}

function Door({ tex }: { tex: ReturnType<typeof useShellTextures> }) {
  const glass = useTexture("door-glass-noir", 256, 256, (g, w, h) => {
    g.fillStyle = "#bcbcc2";
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 0.1, 2500);
    g.textAlign = "center";
    g.font = `36px ${FONT.type}`;
    g.fillStyle = "#111113";
    g.fillText("CHAT", w / 2, h / 2 - 10);
    g.fillStyle = NOIR.redDark;
    g.fillText("GUESSR", w / 2, h / 2 + 28);
    g.fillStyle = "#222226";
    g.font = `16px ${FONT.type}`;
    g.fillText("DETETIVES DO CHAT", w / 2, h / 2 + 62);
  });
  return (
    <group position={[0, 0, ROOM]} rotation={[0, Math.PI, 0]}>
      <P geo="plane" p={[0, H / 2, 0]} s={[ROOM * 2, H, 1]} map={tex.wallTex} c="#ffffff" noLine />
      <P p={[0, 0.72, 0.03]} s={[ROOM * 2, 1.44, 0.06]} map={tex.woodTex} c="#ffffff" noLine />
      <P p={[0, 1.47, 0.07]} s={[ROOM * 2, 0.07, 0.1]} c="#18181b" />
      <P p={[0, 1.6, 0.06]} s={[1.5, 3.2, 0.1]} c="#141417" />
      <P p={[0, 1.6, 0.1]} s={[1.3, 3.05, 0.06]} c="#2c2c32" />
      <P geo="plane" p={[0, 2.4, 0.14]} s={[0.9, 0.9, 1]} map={glass} c="#ffffff" />
      <P geo="sphere" p={[0.5, 1.45, 0.18]} s={0.06} c="#b8b8be" />
    </group>
  );
}

function Shell() {
  const tex = useShellTextures();
  return (
    <>
      <P geo="plane" p={[0, 0, 0]} r={[-Math.PI / 2, 0, 0]} s={[ROOM * 2, ROOM * 2, 1]} map={tex.floorTex} c="#ffffff" noLine />
      <P geo="plane" p={[0, H, 0]} r={[Math.PI / 2, 0, 0]} s={[ROOM * 2, ROOM * 2, 1]} c="#121215" noLine />
      <WallShell wall="mesa" tex={tex}>
        <P p={[0.2, 0.012, 2.1]} s={[5.6, 0.02, 2.3]} map={tex.rugTex} c="#ffffff" line={0.01} />
        <WallMesa />
      </WallShell>
      <WallShell wall="estante" tex={tex}>
        <P p={[-0.3, 0.012, 2.2]} s={[6, 0.02, 2]} map={tex.rugTex} c="#ffffff" line={0.01} />
        <WallEstante />
      </WallShell>
      <WallShell wall="quadro" tex={tex}>
        <WallQuadro />
      </WallShell>
      <Door tex={tex} />
    </>
  );
}

export default function Scene({ onReady }: { onReady: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 55, near: 0.05, far: 40, position: [0, EYE, 0] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady();
      }}
      onPointerMissed={() => useRoom.getState().setHover(null)}
    >
      <color attach="background" args={["#08080a"]} />
      <fog attach="fog" args={["#0d0d10", 9.5, 22]} />
      <hemisphereLight args={["#d6d6dc", "#202025", 2.05]} />
      <ambientLight intensity={0.72} color="#cfcfd5" />
      <directionalLight position={[2, 4, 3]} intensity={0.58} color="#f5f5f7" />
      <Rig />
      <Shell />
    </Canvas>
  );
}
