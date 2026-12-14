"use client";

/* Objetos novos da parede da escrivaninha:
   - Rádio amador (entrar com a Twitch): mostrador com agulha que varre a faixa.
   - TV de tubo (campeonatos): chuvisco de TV fora do ar; ao abrir vira o menu analógico.
   - Pasta do caso (começar a partida): capa na escrivaninha; ao abrir mostra as duas folhas. */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FloatingLabel, Hotspot, P, speckle, useLiveTexture, useScreenTexture, useTexture, wrapLines } from "./kit";
import { useRoom } from "./store";
import { BRACKET_SIZE, DIFFICULTIES, GAMES, NOIR, bracketNames } from "./data";
import { FONT } from "./fonts";

/* ====================== Rádio amador ====================== */

function RadioTable() {
  return (
    <group>
      <P p={[0, 0.82, 0]} s={[1.6, 0.06, 0.8]} c="#303036" line={0.02} />
      <P p={[0, 0.33, 0]} s={[1.46, 0.04, 0.7]} c="#26262b" line={0.012} />
      {(
        [
          [-0.72, -0.34],
          [0.72, -0.34],
          [-0.72, 0.34],
          [0.72, 0.34],
        ] as const
      ).map(([x, z], i) => (
        <P key={i} geo="cyl8" p={[x, 0.4, z]} s={[0.04, 0.8, 0.04]} c="#1c1c20" line={0.01} />
      ))}
      {/* prateleira de baixo: bateria e um maço de papéis */}
      <P p={[-0.35, 0.44, 0]} s={[0.42, 0.18, 0.3]} c="#46464c" line={0.012} />
      <P p={[-0.35, 0.54, 0.1]} s={[0.14, 0.03, 0.01]} c="#e8e8e6" line={0.005} />
      {[0, 1, 2, 3, 4].map((i) => (
        <P key={i} p={[0.3, 0.375 + i * 0.022, 0]} r={[0, i * 0.06, 0]} s={[0.5, 0.018, 0.36]} c={i % 2 ? "#e8e8e6" : "#d4d4d2"} line={0.005} />
      ))}
    </group>
  );
}

export function RadioStation({ x = -4.1, z = 0.5 }: { x?: number; z?: number }) {
  const dial = useTexture("radio-dial-noir", 320, 90, (g, w, h) => {
    g.fillStyle = "#e9e9e4";
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 0.05, 500);
    g.fillStyle = "#111113";
    g.textAlign = "center";
    g.font = `15px ${FONT.type}`;
    ["3.5", "7", "14", "21", "28"].forEach((m, i) => g.fillText(m, 30 + i * ((w - 60) / 4), 30));
    for (let i = 0; i <= 40; i++) g.fillRect(20 + i * ((w - 40) / 40), 38, 2, i % 5 === 0 ? 18 : 9);
    g.font = `13px ${FONT.type}`;
    g.fillText("MHz · ONDAS CURTAS · TWITCH", w / 2, 80);
  });
  const dialMat = useMemo(() => new THREE.MeshBasicMaterial({ map: dial, toneMapped: false }), [dial]);
  const needle = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    const st = useRoom.getState();
    const t = clock.elapsedTime;
    const fast = st.hover === "radio" || st.focus === "radio";
    if (needle.current) {
      const sweep = Math.sin(t * (fast ? 2.4 : 0.55)) * 0.5 + Math.sin(t * (fast ? 5.1 : 1.3)) * 0.12;
      needle.current.position.x = THREE.MathUtils.lerp(needle.current.position.x, -0.15 + sweep * 0.42, 0.25);
    }
    if (lamp.current) lamp.current.scale.setScalar(1 + (fast ? Math.sin(t * 9) * 0.25 : Math.sin(t * 2) * 0.08));
    if (spin.current) spin.current.rotation.z += dt * (fast ? 1.4 : 0.15);
  });
  return (
    <group position={[x, 0, z]}>
      <RadioTable />
      <FloatingLabel id="radio" p={[0.1, 2.15, 0.2]} scale={0.9} />
      <Hotspot id="radio" at={[0, 1.05, 0]}>
        <group position={[-0.08, 0.85, 0]}>
          {/* caixa de metal */}
          <P p={[0, 0.2, 0]} s={[1.0, 0.4, 0.52]} c="#2b2b30" line={0.016} />
          <P p={[0, 0.2, 0.262]} s={[0.95, 0.36, 0.014]} c="#4a4a50" line={0.01} />
          {/* mostrador iluminado + agulha */}
          <P p={[-0.17, 0.27, 0.27]} s={[0.54, 0.17, 0.012]} c="#141417" line={0.008} />
          <P geo="plane" p={[-0.17, 0.27, 0.278]} s={[0.5, 0.14, 1]} material={dialMat} noLine />
          <group ref={needle} position={[-0.15, 0.27, 0.285]}>
            <P p={[0, 0, 0]} s={[0.008, 0.15, 0.004]} c={NOIR.red} emissive="#5a0004" noLine />
          </group>
          {/* botões grandes e pequenos */}
          <group ref={spin} position={[-0.36, 0.1, 0.275]}>
            <P geo="cyl" r={[Math.PI / 2, 0, 0]} s={[0.075, 0.05, 0.075]} c="#d8d8dc" line={0.008} />
            <P p={[0, 0.05, 0.03]} s={[0.012, 0.04, 0.012]} c="#111113" noLine />
          </group>
          <P geo="cyl" p={[0.04, 0.1, 0.275]} r={[Math.PI / 2, 0, 0]} s={[0.075, 0.05, 0.075]} c="#d8d8dc" line={0.008} />
          {[-0.2, -0.12, -0.04].map((kx) => (
            <P key={kx} geo="cyl" p={[kx, 0.1, 0.272]} r={[Math.PI / 2, 0, 0]} s={[0.026, 0.03, 0.026]} c="#a8a8ae" line={0.006} />
          ))}
          {/* alto-falante */}
          <P p={[0.34, 0.2, 0.272]} s={[0.25, 0.3, 0.006]} c="#17171a" noLine />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <P key={i} p={[0.34, 0.07 + i * 0.043, 0.277]} s={[0.21, 0.012, 0.004]} c="#6a6a70" noLine />
          ))}
          {/* lâmpada vermelha */}
          <group ref={lamp} position={[0.4, 0.37, 0.27]}>
            <P geo="sphere" s={0.02} c={NOIR.red} emissive="#ff2a2a" line={0.004} />
          </group>
          {/* pés */}
          {[-0.4, 0.4].map((fx) => (
            <P key={fx} geo="cyl" p={[fx, -0.01, 0.18]} s={[0.035, 0.03, 0.035]} c="#18181b" noLine />
          ))}
          {/* antena telescópica */}
          <P geo="cyl" p={[0.42, 0.41, -0.12]} s={[0.035, 0.03, 0.035]} c="#18181b" line={0.006} />
          <P geo="cyl8" p={[0.54, 0.86, -0.12]} r={[0, 0, -0.45]} s={[0.011, 1.0, 0.011]} c="#c8c8ce" line={0.005} />
          <P geo="sphere" p={[0.76, 1.3, -0.12]} s={0.022} c={NOIR.red} line={0.005} />
          {/* microfone de mesa */}
          <group position={[0.66, 0, 0.16]}>
            <P geo="cyl" p={[0, 0.015, 0]} s={[0.075, 0.03, 0.075]} c="#1c1c20" line={0.008} />
            <P geo="cyl8" p={[0, 0.14, 0]} s={[0.014, 0.22, 0.014]} c="#c8c8ce" line={0.006} />
            <P geo="sphere" p={[0, 0.3, 0]} s={[0.05, 0.065, 0.05]} c="#8a8a90" line={0.008} />
          </group>
          {/* chave de telégrafo */}
          <group position={[-0.62, 0, 0.12]}>
            <P p={[0, 0.015, 0]} s={[0.22, 0.03, 0.14]} c="#1c1c20" line={0.008} />
            <P p={[0.02, 0.05, 0]} r={[0, 0, 0.08]} s={[0.16, 0.012, 0.025]} c="#b8b8be" line={0.005} />
            <P geo="sphere" p={[-0.08, 0.075, 0]} s={0.026} c="#111113" line={0.005} />
          </group>
        </group>
      </Hotspot>
    </group>
  );
}

/* ====================== TV de tubo (campeonatos) ====================== */

const OSD_ICONS = ["CRIA", "ENTR", "MODS", "VER", "SAIR"];

function tvLines(): string[] {
  const st = useRoom.getState();
  const names = bracketNames(st.order, st.joined);
  switch (st.tvTab) {
    case 0:
      return [
        "CRIAR SALA",
        `NOME:   [${(st.roomName || "______").slice(0, 14).toUpperCase()}]`,
        `CANAL:  [${(st.channel || "______").slice(0, 14).toUpperCase()}]`,
        `SALA:   [${st.roomOpen ? "ABERTA" : "FECHADA"}]`,
        `VAGAS:  [${BRACKET_SIZE}]`,
      ];
    case 1:
      return ["ENTRAR NA SALA", `SALA:    [${st.roomOpen ? "ABERTA" : "FECHADA"}]`, `INSCRITOS: [${st.joined ? BRACKET_SIZE : BRACKET_SIZE - 1}/${BRACKET_SIZE}]`, `VOCE:    [${st.joined ? "INSCRITO" : "FORA"}]`];
    case 2:
      return ["MODERACAO", `INSCRICOES: [${st.locked ? "TRAVADAS" : "ABERTAS"}]`, "CHAVE:  [SORTEAR]", "MODS:   [ON]"];
    case 3:
      return ["ASSISTIR", ...[0, 1, 2, 3].map((i) => `${i + 1}  ${names[i * 2].slice(0, 10)} x ${names[i * 2 + 1].slice(0, 10)}`)];
    default:
      return ["SAIR DA SALA", "TEM CERTEZA?", "[SIM]  [NAO]"];
  }
}

function drawTv(g: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const st = useRoom.getState();
  const focused = st.focus === "tv";
  const hover = st.hover === "tv";
  const since = performance.now() - st.tvGlitch;
  const glitch = since < 520 ? 1 - since / 520 : 0;
  if (!focused || glitch > 0.12) {
    // chuvisco de TV fora do ar
    const img = g.createImageData(w, h);
    const amp = focused ? 0.3 + glitch * 0.7 : hover ? 0.95 : 0.68;
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() * 255 * amp;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const by = (t * 46) % (h + 30) - 15;
    g.fillStyle = "rgba(0,0,0,0.3)";
    g.fillRect(0, by, w, 16);
    if (glitch > 0) {
      for (let k = 0; k < 5; k++) {
        g.fillStyle = "rgba(255,255,255,0.6)";
        g.fillRect(0, Math.random() * h, w, 1 + Math.random() * 3);
      }
    }
  } else {
    g.fillStyle = "#060606";
    g.fillRect(0, 0, w, h);
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    // ícones do topo (as categorias do menu analógico)
    const bw = 33;
    OSD_ICONS.forEach((label, i) => {
      const x = 8 + i * (bw + 3);
      const on = st.tvTab === i;
      g.fillStyle = on ? "#f1f1f1" : "#060606";
      g.fillRect(x, 8, bw, 24);
      g.strokeStyle = "#f1f1f1";
      g.lineWidth = 1.5;
      g.strokeRect(x + 0.5, 8.5, bw - 1, 23);
      g.fillStyle = on ? "#060606" : "#f1f1f1";
      g.font = "bold 9px 'Courier New', monospace";
      g.textAlign = "center";
      g.fillText(label, x + bw / 2, 24);
    });
    g.textAlign = "left";
    const lines = tvLines();
    lines.forEach((line, i) => {
      g.font = `bold ${i === 0 ? 11 : 9.5}px 'Courier New', monospace`;
      g.fillStyle = i === 0 ? "#ffffff" : "#d8d8d8";
      g.fillText(line, 10, 52 + i * 15);
    });
    g.fillStyle = "#9a9a9a";
    g.font = "bold 8px 'Courier New', monospace";
    g.fillText("MOVER[< >]  SELECAO[^ v]", 10, h - 8);
    // cursor piscando
    if (Math.floor(t * 2) % 2 === 0) {
      g.fillStyle = "#f1f1f1";
      g.fillRect(w - 16, h - 16, 6, 8);
    }
  }
  // linhas de varredura
  g.fillStyle = "rgba(0,0,0,0.22)";
  for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
  if (!focused) {
    g.textAlign = "right";
    g.font = "bold 10px 'Courier New', monospace";
    g.fillStyle = "rgba(0,0,0,0.85)";
    g.fillText("CH 03", w - 7, 17);
    g.fillStyle = "#f4f4f4";
    g.fillText("CH 03", w - 8, 16);
    if (st.roomOpen) {
      g.fillStyle = NOIR.red;
      g.fillRect(7, 8, 58, 14);
      g.fillStyle = "#f4f4f4";
      g.textAlign = "left";
      g.fillText("AO VIVO", 11, 19);
    }
  }
}

export function TvCorner({ x = 4.05, z = 0.5 }: { x?: number; z?: number }) {
  const tex = useScreenTexture(192, 144, drawTv, 12);
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  return (
    <group position={[x, 0, z]}>
      {/* aparador de madeira */}
      <P p={[0, 0.4, 0]} s={[1.5, 0.8, 0.7]} c="#2c2c31" />
      <P p={[0, 0.82, 0]} s={[1.58, 0.05, 0.76]} c="#3a3a40" line={0.016} />
      {[-0.37, 0.37].map((dx) => (
        <group key={dx}>
          <P p={[dx, 0.55, 0.36]} s={[0.66, 0.34, 0.03]} c="#34343a" line={0.012} />
          <P geo="sphere" p={[dx, 0.55, 0.39]} s={0.024} c="#b8b8be" line={0.005} />
          <P p={[dx, 0.2, 0.36]} s={[0.66, 0.3, 0.03]} c="#2e2e34" line={0.012} />
          <P geo="sphere" p={[dx, 0.2, 0.39]} s={0.024} c="#b8b8be" line={0.005} />
        </group>
      ))}
      {([-0.68, 0.68] as const).map((fx) => (
        <P key={fx} geo="cyl8" p={[fx, 0.02, 0.28]} s={[0.04, 0.05, 0.04]} c="#18181b" noLine />
      ))}

      {/* uísque e copo, como na referência */}
      <group position={[0.64, 0.845, 0.1]}>
        <P geo="cyl" p={[0, 0.11, 0]} s={[0.05, 0.22, 0.05]} c="#16161a" line={0.008} />
        <P geo="cyl" p={[0, 0.27, 0]} s={[0.022, 0.1, 0.022]} c="#16161a" line={0.006} />
        <P geo="plane" p={[0, 0.12, 0.052]} s={[0.05, 0.07, 1]} c="#e6e6e4" line={0.004} />
      </group>
      <P geo="cyl" p={[-0.62, 0.89, 0.18]} s={[0.04, 0.08, 0.04]} c="#9a9aa0" line={0.006} />

      <FloatingLabel id="tv" p={[0, 2.55, 0.35]} scale={0.95} />
      <Hotspot id="tv" at={[0, 1.3, 0]}>
        <group position={[0, 1.29, 0]}>
          {/* caixa da TV */}
          <P p={[0, 0, 0]} s={[1.18, 0.88, 0.7]} c="#55555b" line={0.018} />
          <P p={[-0.14, 0.02, 0.352]} s={[0.86, 0.72, 0.02]} c="#141417" line={0.012} />
          <P geo="plane" p={[-0.14, 0.02, 0.364]} s={[0.72, 0.56, 1]} material={screenMat} noLine />
          {/* painel de controles */}
          <P p={[0.43, 0, 0.352]} s={[0.26, 0.78, 0.014]} c="#2c2c31" line={0.008} />
          <P geo="cyl" p={[0.43, 0.24, 0.372]} r={[Math.PI / 2, 0, 0]} s={[0.09, 0.04, 0.09]} c="#d8d8dc" line={0.008} />
          <P p={[0.43, 0.27, 0.396]} s={[0.012, 0.045, 0.01]} c="#111113" noLine />
          <P geo="cyl" p={[0.43, 0.07, 0.372]} r={[Math.PI / 2, 0, 0]} s={[0.09, 0.04, 0.09]} c="#d8d8dc" line={0.008} />
          <P p={[0.43, 0.1, 0.396]} s={[0.012, 0.045, 0.01]} c="#111113" noLine />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <P key={i} p={[0.43, -0.1 - i * 0.045, 0.362]} s={[0.17, 0.014, 0.006]} c="#0e0e10" noLine />
          ))}
          {/* antena de orelhas de coelho */}
          <P geo="sphere" p={[0, 0.45, 0]} s={[0.13, 0.05, 0.1]} c="#222226" line={0.008} />
          <P geo="cyl8" p={[-0.29, 0.8, 0]} r={[0, 0, 0.7]} s={[0.011, 0.9, 0.011]} c="#c8c8ce" line={0.005} />
          <P geo="sphere" p={[-0.58, 1.17, 0]} s={0.02} c="#c8c8ce" line={0.004} />
          <P geo="cyl8" p={[0.23, 0.83, 0]} r={[0, 0, -0.55]} s={[0.011, 0.9, 0.011]} c="#c8c8ce" line={0.005} />
          <P geo="sphere" p={[0.47, 1.2, 0]} s={0.02} c="#c8c8ce" line={0.004} />
        </group>
      </Hotspot>
    </group>
  );
}

/* ====================== Pasta do caso (começar a partida) ====================== */

const FW = 0.64;
const FH = 0.84;

export function CaseFolder({ x = 0, z = 1.14 }: { x?: number; z?: number }) {
  const channel = useRoom((s) => s.channel);
  const game = useRoom((s) => s.game);
  const difficulty = useRoom((s) => s.difficulty);
  const diff = DIFFICULTIES.find((d) => d.id === difficulty)!;
  const gameName = GAMES.find((g) => g.id === game)?.name;
  const ready = Boolean(channel && game);
  const key = `${channel}|${game}|${difficulty}`;

  const cover = useLiveTexture(
    320,
    420,
    (g, w, h) => {
      g.fillStyle = "#d4d4d7";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 0.06, 1200);
      g.strokeStyle = "#9c9ca2";
      g.lineWidth = 3;
      g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = NOIR.red;
      g.fillRect(14, 14, w - 28, 50);
      g.fillStyle = "#f4f4f1";
      g.textAlign = "center";
      g.font = `27px ${FONT.type}`;
      g.fillText("CHATGUESSR", w / 2, 49);
      g.fillStyle = "#111113";
      g.font = `38px ${FONT.type}`;
      g.fillText("CASO 001", w / 2, 128);
      g.fillStyle = "#f2f2ef";
      g.fillRect(32, 154, w - 64, 128);
      g.fillStyle = "#111113";
      g.textAlign = "left";
      g.font = `19px ${FONT.type}`;
      const row = (label: string, value: string, y: number) => {
        const full = `${label}: ${value}`;
        g.fillText(wrapLines(g, full, w - 100)[0] ?? full, 44, y);
      };
      row("Canal", channel || "—", 192);
      row("Jogo", gameName ?? "—", 226);
      row("Nível", `${diff.name} (${diff.points} pts)`, 260);
      g.save();
      g.translate(w / 2 + 24, 342);
      g.rotate(-0.2);
      g.strokeStyle = NOIR.red;
      g.fillStyle = NOIR.red;
      g.lineWidth = 4;
      g.strokeRect(-104, -27, 208, 54);
      g.textAlign = "center";
      g.font = `27px ${FONT.type}`;
      g.fillText(ready ? "PRONTO" : "CONFIDENCIAL", 0, 9);
      g.restore();
      g.textAlign = "center";
      g.fillStyle = "rgba(17,17,19,0.7)";
      g.font = `15px ${FONT.type}`;
      g.fillText("abra para começar", w / 2, h - 28);
    },
    `cover|${key}`,
  );

  const left = useLiveTexture(
    320,
    420,
    (g, w, h) => {
      g.fillStyle = "#ecece8";
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, 0.05, 900);
      g.fillStyle = NOIR.red;
      g.fillRect(0, 0, w, 14);
      g.fillStyle = "#111113";
      g.textAlign = "left";
      g.font = `27px ${FONT.type}`;
      g.fillText("FICHA DO CASO", 26, 60);
      const rows: [string, string, boolean][] = [
        ["Canal", channel ? `twitch.tv/${channel}` : "—", Boolean(channel)],
        ["Jogo", gameName ?? "—", Boolean(game)],
        ["Nível", `${diff.name} · ${diff.points} pts`, true],
      ];
      g.font = `19px ${FONT.type}`;
      rows.forEach(([label, value, done], i) => {
        const y = 118 + i * 62;
        g.strokeStyle = "#111113";
        g.lineWidth = 2.5;
        g.strokeRect(26, y - 18, 22, 22);
        if (done) {
          g.beginPath();
          g.moveTo(30, y - 7);
          g.lineTo(37, y);
          g.lineTo(46, y - 16);
          g.strokeStyle = NOIR.red;
          g.lineWidth = 3.5;
          g.stroke();
        }
        g.fillStyle = "rgba(17,17,19,0.6)";
        g.font = `14px ${FONT.type}`;
        g.fillText(label.toUpperCase(), 62, y - 14);
        g.fillStyle = "#111113";
        g.font = `19px ${FONT.type}`;
        g.fillText(wrapLines(g, value, w - 100)[0] ?? value, 62, y + 6);
      });
      g.strokeStyle = "rgba(17,17,19,0.4)";
      g.setLineDash([5, 5]);
      g.beginPath();
      g.moveTo(26, 318);
      g.lineTo(w - 26, 318);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = ready ? NOIR.greenDark : NOIR.redDark;
      g.font = `20px ${FONT.type}`;
      const msg = ready ? "Tudo pronto, detetive." : !channel ? "Falta o canal (telefone)." : "Falta o jogo (quadro).";
      g.fillText(msg, 26, 352);
    },
    `left|${key}`,
  );

  const right = useTexture("folder-right-noir", 320, 420, (g, w, h) => {
    g.fillStyle = "#f0f0ec";
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 0.05, 900);
    g.fillStyle = "#111113";
    g.textAlign = "left";
    g.font = `15px ${FONT.type}`;
    g.fillText("NOW GUESSING", 24, 38);
    g.fillStyle = NOIR.red;
    g.textAlign = "right";
    g.fillText("round 1", w - 24, 38);
    g.strokeStyle = "#111113";
    g.lineWidth = 2;
    g.strokeRect(24, 52, w - 48, 82);
    g.fillStyle = "#111113";
    g.textAlign = "left";
    g.font = `17px ${FONT.type}`;
    wrapLines(g, "quem aqui ainda lembra dessa live?", w - 76).forEach((l, i) => g.fillText(l, 36, 82 + i * 22));
    g.font = `14px ${FONT.type}`;
    g.fillText("QUEM DISSE ISSO?", 24, 166);
    ["@aNamiYami", "@rkrutzmann", "@gshiba", "@caue"].forEach((nick, i) => {
      const y = 178 + i * 32;
      g.fillStyle = i === 2 ? NOIR.red : "#111113";
      g.fillRect(24, y, w - 48, 24);
      g.fillStyle = "#f4f4f1";
      g.font = `14px ${FONT.type}`;
      g.fillText(nick, 32, y + 17);
    });
    g.fillStyle = "#111113";
    g.font = `14px ${FONT.type}`;
    g.fillText("STATUS DO DETETIVE", 24, 330);
    g.font = `12px ${FONT.type}`;
    g.fillText("Tentativas restantes", 24, 348);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i < 5 ? NOIR.red : "#ecece8";
      g.fillRect(24 + i * 34, 356, 28, 14);
      g.strokeStyle = NOIR.red;
      g.lineWidth = 1.5;
      g.strokeRect(24 + i * 34, 356, 28, 14);
    }
    g.fillStyle = "rgba(17,17,19,0.55)";
    g.font = `12px ${FONT.type}`;
    g.fillText("exemplo da partida", 24, 398);
  });

  const hinge = useRef<THREE.Group>(null);
  const wrap = useRef<THREE.Group>(null);
  const clip = useRef<THREE.Group>(null);
  const openT = useRef(0);
  useFrame(({ clock }, dt) => {
    const st = useRoom.getState();
    const goal = st.focus === "pasta" ? 1 : st.hover === "pasta" && !st.focus ? 0.12 : 0;
    openT.current += (goal - openT.current) * (1 - Math.pow(0.0008, dt));
    const o = openT.current;
    if (hinge.current) hinge.current.rotation.y = -o * Math.PI * 0.985;
    // recentra a pasta aberta no meio da mesa
    if (wrap.current) wrap.current.position.x = o * (FW / 2);
    if (clip.current) clip.current.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.02;
  });

  return (
    <group position={[x, 1.06, z]}>
      <FloatingLabel id="pasta" p={[0, 1.55, -0.1]} scale={0.9} />
      <Hotspot id="pasta" at={[0, 0.1, 0]}>
        <group>
          {/* atril de madeira que apoia a pasta inclinada */}
          <P p={[0, 0.02, 0]} s={[0.9, 0.04, 0.34]} c="#2a2a2f" line={0.012} />
          <P p={[0, 0.07, 0.15]} s={[0.9, 0.05, 0.04]} c="#34343a" line={0.01} />
          <P geo="cyl8" p={[0, 0.24, -0.16]} r={[0.55, 0, 0]} s={[0.014, 0.52, 0.014]} c="#1c1c20" line={0.006} />
          <group position={[0, 0.09, 0.13]} rotation={[-0.78, 0, 0]}>
            <group ref={wrap}>
              {/* folha de trás (a página da direita quando aberta) */}
              <P p={[0, FH / 2, 0]} s={[FW, FH, 0.012]} c="#bcbcc1" line={0.012} />
              <P geo="plane" p={[0, FH / 2, 0.0075]} s={[FW - 0.04, FH - 0.04, 1]} map={right} c="#ffffff" noLine />
              {/* orelha da pasta com etiqueta vermelha */}
              <P p={[FW / 2 - 0.15, FH + 0.025, 0]} s={[0.26, 0.05, 0.012]} c="#bcbcc1" line={0.01} />
              <P p={[FW / 2 - 0.15, FH + 0.028, 0.0075]} s={[0.17, 0.028, 0.002]} c={NOIR.red} noLine />
              {/* capa articulada na lombada esquerda */}
              <group ref={hinge} position={[-FW / 2, 0, 0.013]}>
                <P p={[FW / 2, FH / 2, 0]} s={[FW, FH, 0.012]} c="#d4d4d7" line={0.012} />
                <P geo="plane" p={[FW / 2, FH / 2, 0.0068]} s={[FW - 0.03, FH - 0.03, 1]} map={cover} c="#ffffff" noLine />
                <P geo="plane" p={[FW / 2, FH / 2, -0.0068]} r={[0, Math.PI, 0]} s={[FW - 0.03, FH - 0.03, 1]} map={left} c="#ffffff" noLine />
                <group ref={clip} position={[FW - 0.1, FH - 0.02, 0.012]}>
                  <P geo="torus" r={[0, 0, 0]} s={[0.045, 0.085, 0.045]} c={NOIR.red} line={0.005} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </Hotspot>
    </group>
  );
}
