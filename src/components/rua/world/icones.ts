// Ícones das placas da rua (traço, quadro de 24×24). Desenhos do Lucide (licença ISC), os mesmos do resto do site.
export const ICONES = {
  tesoura: [
    "M3 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
    "M8.12 8.12 12 12",
    "M20 4 8.12 15.88",
    "M3 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
    "M14.8 14.8 20 20",
  ],
  hamburguer: [
    "M12 16H4a2 2 0 1 1 0-4h16a2 2 0 1 1 0 4h-4.25",
    "M5 12a2 2 0 0 1-2-2 9 7 0 0 1 18 0 2 2 0 0 1-2 2",
    "M5 16a2 2 0 0 0-2 2 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 2 2 0 0 0-2-2q0 0 0 0",
    "m6.67 12 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2",
  ],
  martelo: [
    "m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9",
    "m18 15 4-4",
    "m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5",
  ],
  camiseta: [
    "M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z",
  ],
  cesta: [
    "m15 11-1 9",
    "m19 11-4-7",
    "M2 11h20",
    "m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4",
    "M4.5 15.5h15",
    "m5 11 4-7",
    "m9 11 1 9",
  ],
  loja: [
    "M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5",
    "M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244",
    "M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05",
  ],
  cafe: [
    "M10 2v2",
    "M14 2v2",
    "M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1",
    "M6 2v2",
  ],
  pizza: [
    "m12 14-1 1",
    "m13.75 18.25-1.25 1.42",
    "M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12",
    "M18.8 9.3a1 1 0 0 0 2.1 7.7",
    "M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z",
  ],
  lampada: [
    "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
    "M9 18h6",
    "M10 22h4",
  ],
} as const;

export type Icone = keyof typeof ICONES;

/** Desenha o ícone num canvas, com o canto em (x, y) e o lado pedido. */
export function desenharIcone(g: CanvasRenderingContext2D, icone: Icone, x: number, y: number, lado: number, cor = "#ffffff") {
  g.save();
  g.translate(x, y);
  g.scale(lado / 24, lado / 24);
  g.strokeStyle = cor;
  g.lineWidth = 2.2;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const d of ICONES[icone]) g.stroke(new Path2D(d));
  g.restore();
}
