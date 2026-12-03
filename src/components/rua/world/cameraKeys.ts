/** One camera framing (and scene state) per [data-key] section of the home, in page order. */
export type Vec3 = [number, number, number];
export type CameraKey = {
  pos: Vec3;
  tgt: Vec3;
  shift: number;
  shiftY: number;
  /** As lojas do bairro acesas (e o fundo, o outdoor e o telão no capítulo do crescimento). */
  city: number;
  /** O concorrente aceso, com o pino de busca. */
  rival: number;
  /** A vitrine do visitante acesa. */
  you: number;
  /** O feixe de busca sobre a loja do visitante (encontrado). */
  beam: number;
  /** O diagnóstico: a linha que sobe pela fachada do visitante. */
  scan: number;
  /** A porta de enrolar do visitante subindo. */
  grow: number;
  veilS: number;
  veilF: number;
  tagR: number;
  tagY: number;
};

/**
 * Rua Acesa 2: uma quadra só, com as fachadas viradas para +Z e a frente das lojas em z = 0.
 * Centro (x) da loja do visitante e do concorrente; street-layout.ts confere estes números com os modelos.
 */
export const STREET = { youX: 14.25, rivalX: 19.41, front: 0 } as const;

export const DEFAULT_KEY: CameraKey = {
  pos: [0, 12, 30], tgt: [0, 1.5, 0], shift: 0, shiftY: 0, city: 0.3, rival: 1, you: 0, beam: 0,
  scan: 0, grow: 0, veilS: 0, veilF: 0, tagR: 0, tagY: 0,
};

const key = (k: Partial<CameraKey>): CameraKey => ({ ...DEFAULT_KEY, ...k });
const lit = { you: 1, beam: 1, scan: 1, grow: 1 };
/** x da loja do visitante: começa em STREET.youX e muda com moverRua (fachadas de outro tamanho, ponto_lote_voce). */
let Y: number = STREET.youX;

export const METHOD = 3;

const montarChaves = (): CameraKey[] => [
  // 0 hero: a rua ao anoitecer; no vão entre o texto e o simulador, o concorrente aceso e a sua loja fechada
  key({ pos: [4.8, 4.4, 26], tgt: [16.2, 4.2, -1], shift: 0.02, shiftY: 0, city: 0.45, rival: 1, veilS: 0.92, tagR: 1, tagY: 1 }),
  // 1 dor: na calçada em frente, a sua porta baixada ao lado do concorrente aceso
  key({ pos: [Y - 7, 2.3, 13], tgt: [Y + 2.5, 2, 0], shift: 0.22, city: 0.12, rival: 0.6, veilS: 0.96 }),
  // 2 soluções: as fachadas lado a lado; a solução escolhida acende as lojas daquele tipo
  key({ pos: [-1, 4.4, 25], tgt: [0, 3, 0], shift: 0.24, city: 0.02, rival: 0.45, veilS: 0.96 }),
  DEFAULT_KEY, // 3 método (orbit, see methodKey): a vitrine acende
  // 4 gestão: da calçada em frente, a sua vitrine acesa atrás do painel
  key({ pos: [Y - 6.5, 2.4, 12.5], tgt: [Y + 1, 2.1, 0], shift: 0.22, city: 0.4, rival: 0.4, ...lit, veilS: 0.92 }),
  // 5 crescimento: plano aberto, a rua inteira acesa, outdoor e telão ligados
  key({ pos: [-15, 17, 44], tgt: [-4, 9, -3], city: 1, rival: 0.7, ...lit, veilF: 0.72 }),
  // 6 projetos: as lojas reais do bairro, de perto
  key({ pos: [-14, 5.5, 17], tgt: [-6, 2.2, 0], city: 0.9, rival: 0.6, ...lit, veilF: 0.78 }),
  // 7 final: diante da sua fachada ainda apagada. Ela acende pelo LIGHT_EVENT (ver FinalLight).
  key({ pos: [Y - 7, 2.8, 14], tgt: [Y + 0.5, 2.6, 0], shift: 0.24, city: 0.45, rival: 0.35, veilS: 0.9, tagY: 1 }),
];

export const cameraKeys: CameraKey[] = montarChaves();

export const LAST = cameraKeys.length - 1;

/** Refaz as chaves que olham para a loja do visitante (dor, método, gestão, final) com o x real dela. */
export function moverRua(youX: number) {
  if (Math.abs(youX - Y) < 1e-3) return;
  Y = youX;
  cameraKeys.splice(0, cameraKeys.length, ...montarChaves());
}

/** Troca posição e alvo de uma chave (ponto_camera_<capítulo> e ponto_alvo_<capítulo> do pacote da home). O método gira sozinho. */
export function ajustarCamera(i: number, pos?: Vec3, tgt?: Vec3) {
  const k = cameraKeys[i];
  if (!k || i === METHOD || (!pos && !tgt)) return;
  cameraKeys[i] = { ...k, pos: pos ?? k.pos, tgt: tgt ?? k.tgt };
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

/** O método gira em volta da loja do visitante: diagnóstico, porta subindo, vitrine acesa e encontrada na busca. */
export function methodKey(p: number): CameraKey {
  const a = lerp(0.95, -0.35, smooth(p));
  const r = 12.5;
  const tg: [number, number, number] = [Y, 1.7 + p * 0.5, -1];
  return key({
    pos: [tg[0] + Math.sin(a) * r, lerp(4.5, 7, p), tg[2] + Math.cos(a) * r],
    tgt: tg,
    shift: 0.22,
    city: 0.2 + 0.25 * p,
    rival: lerp(0.8, 0.5, p),
    scan: ramp(p, 0.02, 0.24),
    grow: smooth(ramp(p, 0.26, 0.48)),
    you: ramp(p, 0.52, 0.74),
    beam: smooth(ramp(p, 0.77, 0.95)),
    veilS: 0.96,
    tagY: ramp(p, 0.9, 1),
  });
}

export function mixKey(A: CameraKey, B: CameraKey, t: number): CameraKey {
  const out = { ...A };
  out.pos = A.pos.map((v, j) => lerp(v, B.pos[j], t)) as Vec3;
  out.tgt = A.tgt.map((v, j) => lerp(v, B.tgt[j], t)) as Vec3;
  for (const k of ["shift", "shiftY", "city", "rival", "you", "beam", "scan", "grow", "veilS", "veilF", "tagR", "tagY"] as const) {
    out[k] = lerp(A[k], B[k], t);
  }
  // um arco suave entre capítulos (rua pequena: sobe pouco)
  out.pos[1] += Math.sin(Math.PI * t) * 2.5;
  return out;
}
