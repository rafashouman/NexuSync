import { create } from "zustand";
import { BRACKET_SIZE, WALLS, hotspotById, type Difficulty, type GameId, type HotspotId, type Lang, type WallId } from "./data";

export type Note = { id: number; text: string };

type RoomState = {
  wall: WallId;
  focus: HotspotId | null;
  hover: HotspotId | null;
  /** Momento (ms) em que a parede atual piscou os objetos clicáveis. */
  hintAt: number;
  channel: string;
  game: GameId | null;
  difficulty: Difficulty;
  lang: Lang;
  notes: Note[];
  rankingTab: number;
  rankingChannel: string;
  muted: boolean;
  /** Pequeno giro da câmera ao arrastar (radianos). */
  drag: number;
  /** Recado que está sendo batido na máquina de escrever. */
  draft: string;
  /** TV dos campeonatos: aba do menu, instante do último "chuvisco" e estado da sala. */
  tvTab: number;
  tvGlitch: number;
  roomName: string;
  roomOpen: boolean;
  joined: boolean;
  locked: boolean;
  order: number[];
  setWall: (wall: WallId) => void;
  step: (dir: 1 | -1) => void;
  open: (id: HotspotId) => void;
  close: () => void;
  setHover: (id: HotspotId | null) => void;
  setChannel: (channel: string) => void;
  setGame: (game: GameId) => void;
  setDifficulty: (d: Difficulty) => void;
  setLang: (lang: Lang) => void;
  addNote: (text: string) => void;
  setRankingTab: (i: number) => void;
  setRankingChannel: (c: string) => void;
  toggleMuted: () => void;
  setDrag: (v: number) => void;
  setDraft: (text: string) => void;
  setTvTab: (i: number) => void;
  glitchTv: () => void;
  setRoomName: (name: string) => void;
  openRoom: () => void;
  joinRoom: () => void;
  toggleLock: () => void;
  shuffleBracket: () => void;
  leaveRoom: () => void;
};

const shuffled = () => {
  const a = Array.from({ length: BRACKET_SIZE }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const useRoom = create<RoomState>((set, get) => ({
  wall: "mesa",
  focus: null,
  hover: null,
  hintAt: 0,
  channel: "",
  game: null,
  difficulty: "medio",
  lang: "pt",
  notes: [],
  rankingTab: 0,
  rankingChannel: "",
  muted: false,
  drag: 0,
  draft: "",
  tvTab: 0,
  tvGlitch: 0,
  roomName: "",
  roomOpen: false,
  joined: false,
  locked: false,
  order: Array.from({ length: BRACKET_SIZE }, (_, i) => i),
  setWall: (wall) => set({ wall, focus: null, drag: 0, hintAt: performance.now() }),
  step: (dir) => {
    const i = WALLS.indexOf(get().wall);
    const next = WALLS[(i + dir + WALLS.length) % WALLS.length];
    set({ wall: next, focus: null, drag: 0, hintAt: performance.now() });
  },
  open: (id) => set({ focus: id, wall: hotspotById(id).wall, hover: null, drag: 0, ...(id === "tv" ? { tvGlitch: performance.now() } : {}) }),
  close: () => set({ focus: null }),
  setHover: (hover) => set({ hover }),
  setChannel: (channel) => set({ channel }),
  setGame: (game) => set({ game }),
  setDifficulty: (difficulty) => set({ difficulty }),
  setLang: (lang) => set({ lang }),
  addNote: (text) => {
    const notes = [...get().notes, { id: Date.now(), text }].slice(-6);
    set({ notes });
    try {
      localStorage.setItem("chatguessr-notes", JSON.stringify(notes));
    } catch {}
  },
  setRankingTab: (rankingTab) => set({ rankingTab }),
  setRankingChannel: (rankingChannel) => set({ rankingChannel }),
  toggleMuted: () => set({ muted: !get().muted }),
  setDrag: (drag) => set({ drag }),
  setDraft: (draft) => set({ draft }),
  setTvTab: (tvTab) => set({ tvTab, tvGlitch: performance.now() }),
  glitchTv: () => set({ tvGlitch: performance.now() }),
  setRoomName: (roomName) => set({ roomName: roomName.slice(0, 22) }),
  openRoom: () => set({ roomOpen: true, order: shuffled(), tvGlitch: performance.now() }),
  joinRoom: () => set({ joined: true, tvGlitch: performance.now() }),
  toggleLock: () => set({ locked: !get().locked }),
  shuffleBracket: () => set({ order: shuffled(), tvGlitch: performance.now() }),
  leaveRoom: () => set({ roomOpen: false, joined: false, locked: false, roomName: "", tvGlitch: performance.now() }),
}));

/* Sons suaves (Web Audio): clique de tecla e um acorde curto. */
let ctx: AudioContext | null = null;
function audio() {
  if (typeof window === "undefined" || useRoom.getState().muted) return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, gain: number, type: OscillatorType = "sine") {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  key: () => tone(1500 + Math.random() * 400, 0, 0.05, 0.025, "triangle"),
  pick: () => {
    tone(523.25, 0, 0.35, 0.05);
    tone(659.25, 0.07, 0.4, 0.04);
  },
  done: () => {
    tone(523.25, 0, 0.5, 0.045);
    tone(659.25, 0.09, 0.5, 0.04);
    tone(783.99, 0.18, 0.7, 0.04);
  },
  turn: () => tone(392, 0, 0.25, 0.025),
};
