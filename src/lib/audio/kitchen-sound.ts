/**
 * Sons curtos e suaves de operação (balcão e cozinha), gerados no navegador. Começa mudo: o navegador só libera
 * áudio depois de um toque, e quem está na cozinha escolhe ligar. Extraído do Kobra Fire para ser reaproveitado.
 */
export class KitchenSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = false;

  private init() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx?.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private tone(freq: number, start: number, length: number, volume: number, type: OscillatorType = "sine", endFreq?: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.004, start + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  playClick() {
    if (!this.enabled || !this.init() || !this.ctx) return;
    this.tone(520, this.ctx.currentTime, 0.045, 0.1, "triangle", 180);
  }

  playAddCart() {
    if (!this.enabled || !this.init() || !this.ctx) return;
    const now = this.ctx.currentTime;
    [440, 660].forEach((freq, i) => this.tone(freq, now + i * 0.06, 0.12, 0.12));
  }

  /** Acorde de sino: pedido concluído ou confirmado. */
  playSuccessBell() {
    if (!this.enabled || !this.init() || !this.ctx) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, i) => this.tone(freq, now + i * 0.08, 0.35, 0.15, "triangle"));
  }

  /** Pedido novo chegou: duas notas suaves, repetidas uma vez para ser ouvido com a chapa ligada. */
  playArrival() {
    if (!this.enabled || !this.init() || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.7].forEach((offset) => {
      this.tone(659.25, now + offset, 0.4, 0.16, "sine");
      this.tone(987.77, now + offset + 0.14, 0.5, 0.14, "sine");
    });
  }

  playError() {
    if (!this.enabled || !this.init() || !this.ctx) return;
    this.tone(220, this.ctx.currentTime, 0.22, 0.1, "triangle", 150);
  }
}
