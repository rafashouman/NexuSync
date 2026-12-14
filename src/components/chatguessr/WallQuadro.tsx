"use client";

/* Parede do quadro (Moodboard pág. 5):
   - Ambiente todo em P&B Noir (gaveteiros, mesas, pastas, mapa e fichas)
   - Tudo que é interativo em tons chamativos Sin City:
     * Quadro dos Suspeitos com fios vermelhos, tachinhas vermelhas e círculo vermelho
     * Carimbos de Dificuldade do Caso em Verde, Amarelo/Ouro e Vermelho
   - A ficha do caso na mesa só mostra o resumo; começar a partida agora é na pasta da escrivaninha.
   - Textos flutuantes 3D: QUADRO DOS SUSPEITOS, DIFICULDADE DO CASO */

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { FilingCabinet, FloatingLabel, Handle, Hotspot, LightCone, P, canvasTexture, speckle, useLiveTexture, useTexture, wrapLines } from "./kit";
import { Bin, BoxStack, CardboardBox, FloorSheets } from "./Props";
import { useRoom, sfx } from "./store";
import { DIFFICULTIES, GAMES, NOIR, type Difficulty, type GameId } from "./data";
import { FONT } from "./fonts";

type V2 = [number, number];

const CARD_POS: V2[] = [
  [0.1, 0.52],
  [0.82, 0.6],
  [1.52, 0.48],
  [0.45, -0.1],
  [1.22, -0.12],
  [-1.38, -0.68],
  [-0.48, -0.7],
  [0.5, -0.74],
];
const MAP_PIN: V2 = [-1.0, 0.3];

/* ---------------- Fichas dos jogos em P&B com destaque vermelho ---------------- */

function cardTexture(name: string, tag: string, i: number) {
  return canvasTexture(256, 300, (g, w, h) => {
    g.fillStyle = "#e8e8e6";
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 0.05, 700);
    // "foto" P&B
    g.fillStyle = "#c4c4c8";
    g.fillRect(22, 22, w - 44, 150);
    g.fillStyle = "#222226";
    const cx = w / 2;
    if (i % 2 === 0) {
      g.beginPath();
      g.arc(cx, 82, 30, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.ellipse(cx, 172, 62, 52, 0, Math.PI, 0);
      g.fill();
    } else {
      // balão de chat P&B
      g.beginPath();
      g.roundRect(46, 50, w - 92, 76, 14);
      g.fill();
      g.beginPath();
      g.moveTo(80, 124);
      g.lineTo(70, 152);
      g.lineTo(104, 126);
      g.fill();
      g.fillStyle = "#dedee0";
      g.font = `42px ${FONT.type}`;
      g.textAlign = "center";
      g.fillText("?", cx, 102);
      g.textAlign = "left";
    }
    g.fillStyle = NOIR.redDark;
    g.font = `16px ${FONT.type}`;
    g.fillText(tag.toUpperCase(), 22, 200);
    g.fillStyle = "#111113";
    g.font = `24px ${FONT.type}`;
    wrapLines(g, name, w - 40)
      .slice(0, 2)
      .forEach((l, k) => g.fillText(l, 22, 234 + k * 28));
  });
}

function GameCard({ index, id, name, tag, pos }: { index: number; id: GameId; name: string; tag: string; pos: V2 }) {
  const selected = useRoom((s) => s.game === id);
  // Quando nenhum jogo foi escolhido ainda, circula o Caso nº 1 como na pág. 5 do Moodboard
  const circled = useRoom((s) => (s.game ? s.game === id : index === 0));
  const tex = useMemo(() => cardTexture(name, tag, index), [name, tag, index]);
  const ref = useRef<THREE.Group>(null);
  const tilt = ((index * 37) % 9) / 100 - 0.04;
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    g.position.z = THREE.MathUtils.lerp(g.position.z, selected ? 0.17 : 0.09, 0.15);
    const s = THREE.MathUtils.lerp(g.scale.x, selected ? 1.08 : 1, 0.15);
    g.scale.setScalar(s);
  });
  const pick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    const st = useRoom.getState();
    st.setGame(id);
    if (st.focus !== "quadro") st.open("quadro");
    sfx.pick();
  };
  return (
    <group ref={ref} position={[pos[0], pos[1], 0.09]} rotation={[0, 0, tilt]} onClick={pick}>
      <P geo="plane" s={[0.5, 0.58, 1]} map={tex} c="#ffffff" line={0.008} />
      <P geo="sphere" p={[0, 0.25, 0.03]} s={0.03} c={NOIR.red} line={0.006} />
      {circled && <P geo="torus" p={[0, 0.01, 0.02]} s={[0.37, 0.43, 0.28]} c={NOIR.red} emissive="#4a0004" noLine />}
    </group>
  );
}

function Strings() {
  const geo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: NOIR.red }), []);
  const segs = useMemo(() => {
    const pins: V2[] = CARD_POS.map(([x, y]) => [x, y + 0.25]);
    const pairs: [V2, V2][] = [
      [MAP_PIN, pins[0]],
      [MAP_PIN, pins[3]],
      [MAP_PIN, pins[6]],
      [pins[0], pins[1]],
      [pins[1], pins[4]],
      [pins[3], pins[4]],
      [pins[3], pins[7]],
      [pins[2], pins[4]],
      [[-1.5, 0.7], MAP_PIN],
      [[-0.55, 0.05], pins[5]],
    ];
    return pairs.map(([a, b]) => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, len: Math.hypot(dx, dy), ang: Math.atan2(dy, dx) - Math.PI / 2 };
    });
  }, []);
  return (
    <group position={[0, 0, 0.075]}>
      {segs.map((s, i) => (
        <mesh key={i} geometry={geo} material={mat} position={[s.x, s.y, 0]} rotation={[0, 0, s.ang]} scale={[0.011, s.len, 0.011]} raycast={() => null} />
      ))}
      {[MAP_PIN, [-1.5, 0.7] as V2, [-0.55, 0.05] as V2].map((p, i) => (
        <P key={i} geo="sphere" p={[p[0], p[1], 0]} s={0.032} c="#26262a" line={0.006} />
      ))}
    </group>
  );
}

function Board() {
  const cork = useTexture("board-noir", 1024, 600, (g, w, h) => {
    g.fillStyle = "#6e6e74";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) {
      g.fillStyle = Math.random() > 0.5 ? "rgba(30,30,34,0.34)" : "rgba(210,210,218,0.26)";
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    // mapa da cidade em P&B
    const mx = 60;
    const my = 70;
    const mw = 370;
    const mh = 300;
    g.save();
    g.translate(mx, my);
    g.rotate(-0.02);
    g.fillStyle = "#d4d4d8";
    g.fillRect(0, 0, mw, mh);
    g.strokeStyle = "#9e9ea4";
    g.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      g.strokeRect(Math.random() * mw, Math.random() * mh, 20 + Math.random() * 40, 16 + Math.random() * 30);
    }
    g.strokeStyle = "#7c7c82";
    g.lineWidth = 5;
    for (let i = 1; i < 6; i++) {
      g.beginPath();
      g.moveTo(0, (i * mh) / 6 + Math.sin(i) * 10);
      g.lineTo(mw, (i * mh) / 6 - Math.cos(i) * 12);
      g.stroke();
      g.beginPath();
      g.moveTo((i * mw) / 6, 0);
      g.lineTo((i * mw) / 6 + Math.sin(i) * 20, mh);
      g.stroke();
    }
    g.strokeStyle = "#54545a";
    g.lineWidth = 22;
    g.beginPath();
    g.moveTo(mw, 60);
    g.bezierCurveTo(250, 80, 260, 190, 150, 170);
    g.bezierCurveTo(60, 150, 40, 240, 0, 260);
    g.stroke();
    g.strokeStyle = "#222226";
    g.lineWidth = 3;
    g.strokeRect(0, 0, mw, mh);
    g.restore();
    // bilhetes soltos em P&B
    const note = (x: number, y: number, r: number, ww: number, hh: number) => {
      g.save();
      g.translate(x, y);
      g.rotate(r);
      g.fillStyle = "#e2e2e0";
      g.fillRect(0, 0, ww, hh);
      g.fillStyle = "#5c5c62";
      for (let i = 0; i < Math.floor(hh / 16) - 1; i++) g.fillRect(10, 16 + i * 14, ww - 30 - Math.random() * 20, 4);
      g.restore();
    };
    note(800, 380, 0.05, 110, 90);
    note(110, 420, -0.06, 120, 110);
    speckle(g, w, h, 0.05, 4000);
  });
  return (
    <>
      <FloatingLabel id="quadro" p={[0, 4.38, 0.25]} scale={1.1} />
      <Hotspot id="quadro">
        <group position={[0, 2.9, 0.06]}>
          <P s={[3.95, 2.35, 0.1]} c="#46464c" line={0.025} />
          <P geo="plane" p={[0, 0, 0.055]} s={[3.75, 2.15, 1]} map={cork} c="#ffffff" noLine />
          <Strings />
          {GAMES.map((g, i) => (
            <GameCard key={g.id} index={i} id={g.id} name={g.name} tag={g.tag} pos={CARD_POS[i]} />
          ))}
        </group>
      </Hotspot>
    </>
  );
}

/* ---------------- Luminária pendente Noir ---------------- */

function Pendant() {
  const swing = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (swing.current) swing.current.rotation.z = Math.sin(clock.elapsedTime * 0.6) * 0.015;
  });
  return (
    <group ref={swing} position={[0, 5, 1.1]}>
      <P geo="cyl8" p={[0, -0.2, 0]} s={[0.012, 0.4, 0.012]} c="#161619" noLine />
      <group position={[0, -0.48, 0]}>
        <mesh scale={[0.75, 0.42, 0.75]}>
          <sphereGeometry args={[1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshToonMaterial color="#242429" side={THREE.DoubleSide} />
        </mesh>
        <P geo="sphere" p={[0, -0.02, 0]} s={[0.2, 0.08, 0.2]} c="#f6f6f2" emissive="#e8e8e2" noLine />
        <LightCone p={[0, 0, 0]} r={[-0.42, 0, 0]} radius={1.9} height={2.5} opacity={0.07} />
      </group>
      <pointLight position={[0, -0.8, -0.3]} intensity={9.5} distance={6} decay={1.5} color="#f2f2ef" />
    </group>
  );
}

/* ---------------- Móveis do fundo em P&B ---------------- */

function LowCabinet({ x, w = 1.9 }: { x: number; w?: number }) {
  return (
    <group position={[x, 0, 0.4]}>
      <P p={[0, 0.55, 0]} s={[w, 1.1, 0.78]} c="#242428" />
      <P p={[0, 1.13, 0.02]} s={[w + 0.1, 0.07, 0.85]} c="#303036" />
      {[-w / 4, w / 4].map((dx) => (
        <group key={dx}>
          <P p={[dx, 0.55, 0.405]} s={[w / 2 - 0.1, 0.9, 0.03]} c="#2d2d33" line={0.012} />
          <P geo="cyl8" p={[dx + (dx < 0 ? w / 4 - 0.12 : -w / 4 + 0.12), 0.62, 0.44]} s={[0.022, 0.26, 0.022]} c="#b8b8be" line={0.006} />
        </group>
      ))}
    </group>
  );
}

function Binder({ p, c = "#222227" }: { p: [number, number, number]; c?: string }) {
  return (
    <group position={p}>
      <P p={[0, 0.3, 0]} s={[0.15, 0.6, 0.42]} c={c} line={0.012} />
      <P p={[0, 0.4, 0.212]} s={[0.1, 0.26, 0.004]} c="#e4e4e2" noLine />
      <P geo="cyl" p={[0, 0.14, 0.214]} r={[Math.PI / 2, 0, 0]} s={[0.035, 0.005, 0.035]} c="#e4e4e2" line={0.005} />
    </group>
  );
}

function Stack({ p, n = 6, w = 0.5 }: { p: [number, number, number]; n?: number; w?: number }) {
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => (
        <P key={i} p={[Math.sin(i * 1.7) * 0.012, 0.012 + i * 0.022, 0]} s={[w, 0.018, 0.34]} c={i % 2 ? "#e6e6e4" : "#d4d4d2"} line={0.005} />
      ))}
    </group>
  );
}

function Back() {
  return (
    <group>
      <LowCabinet x={-4.65} />
      <LowCabinet x={4.65} />
      {[-5.25, -5.08, -4.91].map((x) => (
        <Binder key={x} p={[x, 1.17, 0.3]} />
      ))}
      <Stack p={[-4.35, 1.17, 0.35]} n={7} />
      {[4.0, 4.17].map((x) => (
        <Binder key={x} p={[x, 1.17, 0.3]} />
      ))}
      <Stack p={[4.75, 1.17, 0.35]} n={8} />

      <FilingCabinet p={[-2.65, 0, 0]} drawers={4} h={2.55} w={1.1} />
      <FilingCabinet p={[2.65, 0, 0]} drawers={4} h={2.55} w={1.1} />
      <Binder p={[-2.88, 2.55, 0.3]} />
      <Binder p={[-2.7, 2.55, 0.3]} />
      <P p={[-2.3, 2.72, 0.35]} s={[0.55, 0.34, 0.5]} c="#8c8c92" />

      {/* caixa de arquivo morto sobre o gaveteiro */}
      <P p={[2.65, 2.75, 0.35]} s={[0.8, 0.4, 0.55]} c="#96969c" />
      <P p={[2.65, 2.78, 0.63]} s={[0.32, 0.09, 0.012]} c="#e8e8e6" line={0.006} />

      {/* balcão sob o quadro */}
      <group position={[0, 0, 0.35]}>
        <P p={[0, 0.5, 0]} s={[3.9, 1.0, 0.7]} c="#242428" />
        <P p={[0, 1.03, 0.02]} s={[4.0, 0.07, 0.78]} c="#303036" />
        {[-1.3, 0, 1.3].map((x) => (
          <P key={x} p={[x, 0.5, 0.36]} s={[1.2, 0.82, 0.03]} c="#2d2d33" line={0.012} />
        ))}
      </group>
      <Binder p={[-1.45, 1.07, 0.35]} c="#26262b" />
      <Binder p={[-1.28, 1.07, 0.35]} c="#26262b" />
      <Binder p={[-1.11, 1.07, 0.35]} c="#26262b" />
      <Stack p={[-0.5, 1.07, 0.35]} n={5} />
      <Stack p={[0.1, 1.07, 0.35]} n={4} w={0.4} />
      <group position={[0.75, 1.07, 0.38]}>
        <P p={[0, 0.06, 0]} s={[0.4, 0.12, 0.3]} c="#1c1c20" line={0.012} />
        <P geo="cyl" p={[0, 0.16, 0]} r={[0, 0, Math.PI / 2]} s={[0.03, 0.4, 0.03]} c="#1c1c20" line={0.008} />
      </group>
      <group position={[1.45, 1.07, 0.38]}>
        <P p={[0, 0.05, 0]} s={[0.5, 0.1, 0.36]} c="#3a3a40" line={0.012} />
        <Stack p={[0, 0.04, 0]} n={3} w={0.42} />
      </group>
    </group>
  );
}

/* ---------------- Mesa da frente: ficha do caso, chapéu e carimbos ---------------- */

function CaseSheet() {
  const channel = useRoom((s) => s.channel);
  const game = useRoom((s) => s.game);
  const difficulty = useRoom((s) => s.difficulty);
  const tex = useLiveTexture(
    300,
    220,
    (g, w, h) => {
      g.fillStyle = "#ecece8";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 0.05, 600);
      g.fillStyle = NOIR.red;
      g.fillRect(0, 0, w, 10);
      g.fillStyle = "#111113";
      g.font = `22px ${FONT.type}`;
      g.fillText("FICHA CRIMINAL", 20, 38);
      g.font = `17px ${FONT.type}`;
      const name = GAMES.find((x) => x.id === game)?.name ?? "—";
      g.fillText(`Canal: ${channel || "—"}`, 20, 76);
      g.fillText(`Jogo: ${name}`, 20, 104);
      const d = DIFFICULTIES.find((x) => x.id === difficulty)!;
      g.fillText(`Nível: ${d.name} (${d.points} pts)`, 20, 132);
      g.save();
      g.translate(205, 180);
      g.rotate(-0.18);
      g.strokeStyle = d.darkColor;
      g.fillStyle = d.darkColor;
      g.lineWidth = 4;
      g.strokeRect(-70, -24, 140, 44);
      g.font = `23px ${FONT.type}`;
      g.textAlign = "center";
      g.fillText(d.name.toUpperCase(), 0, 8);
      g.restore();
    },
    `${channel}|${game}|${difficulty}`,
  );
  return <P geo="plane" p={[-0.85, 1.075, 2.3]} r={[-Math.PI / 2, 0, 0.08]} s={[0.62, 0.46, 1]} map={tex} c="#ffffff" line={0.006} />;
}

function Stamp({ d, x }: { d: (typeof DIFFICULTIES)[number]; x: number }) {
  const selected = useRoom((s) => s.difficulty === d.id);
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, selected ? 1.16 : 1.07, 0.15);
  });
  const label = useTexture(`stamp-noir-${d.id}`, 128, 52, (g, w, h) => {
    g.fillStyle = d.darkColor;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#f2f2ef";
    g.fillRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#111113";
    g.font = `27px ${FONT.type}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(d.points), w / 2, h / 2 + 2);
  });
  return (
    <group
      ref={ref}
      position={[x, 1.07, 2.35]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return;
        const st = useRoom.getState();
        st.setDifficulty(d.id as Difficulty);
        if (st.focus !== "carimbos") st.open("carimbos");
        sfx.pick();
      }}
    >
      <P p={[0, 0.03, 0]} s={[0.21, 0.06, 0.14]} c={d.darkColor} line={0.01} />
      <P p={[0, 0.07, 0]} s={[0.17, 0.03, 0.12]} c="#222226" line={0.008} />
      <P geo="plane" p={[0, 0.03, 0.071]} s={[0.18, 0.055, 1]} map={label} c="#ffffff" noLine />
      <P geo="cyl" p={[0, 0.17, 0]} s={[0.03, 0.18, 0.03]} c="#26262b" line={0.008} />
      {/* Esfera superior colorida nas cores do Moodboard (verde, amarelo, vermelho) */}
      <P
        geo="sphere"
        p={[0, 0.28, 0]}
        s={selected ? 0.068 : 0.06}
        c={d.color}
        emissive={selected ? d.darkColor : "#000000"}
        line={0.008}
      />
    </group>
  );
}

function FrontDesk() {
  return (
    <group>
      <P p={[0, 1.0, 2.3]} s={[3.5, 0.12, 1.15]} c="#303036" line={0.022} />
      {[-1.25, 1.25].map((x) => (
        <group key={x} position={[x, 0, 2.3]}>
          <P p={[0, 0.47, 0]} s={[0.95, 0.94, 1.0]} c="#242428" />
          {[0, 1].map((i) => (
            <group key={i}>
              <P p={[0, 0.7 - i * 0.4, 0.51]} s={[0.82, 0.34, 0.04]} c="#2d2d33" line={0.012} />
              <Handle p={[0, 0.7 - i * 0.4, 0.56]} w={0.3} />
            </group>
          ))}
        </group>
      ))}
      <P p={[0, 0.5, 1.9]} s={[1.55, 0.9, 0.05]} c="#1c1c20" noLine />
      {/* bandejas */}
      <group position={[-1.35, 1.06, 2.25]} rotation={[0, 0.06, 0]}>
        <P p={[0, 0.06, 0]} s={[0.55, 0.12, 0.42]} c="#2a2a30" line={0.014} />
        <P p={[0, 0.1, 0]} s={[0.47, 0.05, 0.34]} c="#e4e4e2" noLine />
      </group>
      <CaseSheet />
      <FloatingLabel id="carimbos" p={[0.9, 1.74, 2.35]} scale={0.85} />
      <Hotspot id="carimbos">
        <group>
          <P p={[0.9, 1.075, 2.15]} s={[0.42, 0.03, 0.18]} c="#202024" line={0.008} />
          {DIFFICULTIES.map((d, i) => (
            <Stamp key={d.id} d={d} x={0.6 + i * 0.3} />
          ))}
        </group>
      </Hotspot>
    </group>
  );
}

export default function WallQuadro() {
  return (
    <group>
      <Back />
      <Board />
      <Pendant />
      <FrontDesk />
      <FloorSheets
        items={[
          [-4.1, 2.4, 0.4],
          [-3.3, 2.7, -0.3],
          [3.6, 2.6, 0.2],
          [4.5, 2.3, -0.5],
        ]}
      />
      <BoxStack p={[-5.0, 0, 1.55]} ry={0.2} />
      <CardboardBox p={[5.15, 0, 1.55]} ry={-0.25} s={[0.7, 0.5, 0.52]} c="#919197" />
      <Bin p={[-3.4, 0, 1.25]} />
    </group>
  );
}
