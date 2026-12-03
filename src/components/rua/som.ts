// Som da Rua Acesa: opcional, mudo por padrão, feito na hora (Web Audio). Notas curtas e macias ao acender uma
// fachada e um ar de rua quase imperceptível. Nada toca antes de o visitante ligar.
let ctx: AudioContext | null = null;
let saida: GainNode | null = null;
let ar: GainNode | null = null;
let ligado = false;

const ESCALA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];

function montar() {
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return false;
  ctx = new Ctor();
  saida = ctx.createGain();
  saida.gain.value = 0.5;
  const suave = ctx.createBiquadFilter();
  suave.type = "lowpass";
  suave.frequency.value = 2600;
  saida.connect(suave).connect(ctx.destination);
  // ar da rua: ruído bem filtrado, baixinho
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) { b = b * 0.985 + (Math.random() * 2 - 1) * 0.015; d[i] = b * 3; }
  const n = ctx.createBufferSource();
  n.buffer = buf;
  n.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  ar = ctx.createGain();
  ar.gain.value = 0;
  n.connect(lp).connect(ar).connect(saida);
  n.start();
  return true;
}

/** Liga ou desliga (só depois de um clique do visitante). Devolve se ficou ligado. */
export function ligarSom(on: boolean) {
  if (on && !ctx && !montar()) return false;
  ligado = on;
  if (!ctx || !ar) return false;
  void ctx.resume();
  ar.gain.setTargetAtTime(on ? 0.16 : 0, ctx.currentTime, 0.8);
  return on;
}

/** Nota macia de fachada acendendo; `grau` sobe a melodia a cada loja. */
export function tocarAcende(grau = 0) {
  if (!ligado || !ctx || !saida) return;
  const t = ctx.currentTime;
  for (const [i, f] of [ESCALA[grau % ESCALA.length], ESCALA[(grau + 2) % ESCALA.length]].entries()) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = f;
    const t0 = t + i * 0.09;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.09, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + 1.4);
    o.connect(g).connect(saida);
    o.start(t0);
    o.stop(t0 + 1.5);
  }
}
