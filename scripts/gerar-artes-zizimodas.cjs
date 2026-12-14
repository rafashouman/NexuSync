/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Gera as ilustrações de TESTE da Zizi Modas (desenho técnico de moda, em SVG) a partir de
 * src/components/zizimodas/seed.ts: para cada peça e cada cor, frente, costas e detalhe do tecido
 * (presentes: frente, detalhe e embalagem). Saída em public/images/zizimodas.
 * Uso: node scripts/gerar-artes-zizimodas.cjs
 * A loja troca essas artes pelas fotos reais no painel.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "public/images/zizimodas");
const W = 800;
const H = 1000;

function loadSeed() {
  const file = path.join(ROOT, "src/components/zizimodas/seed.ts");
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports });
  return exports.SEED;
}

const slugify = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// ---------------------------------------------------------------- cor

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const rgbToHex = (rgb) => "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => rgbToHex(hexToRgb(a).map((v, i) => v + (hexToRgb(b)[i] - v) * t));
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const isDark = (hex) => luminance(hex) < 0.18;

// ---------------------------------------------------------------- tecidos

/** Padrão do tecido como <pattern>; `liso` e `cetim` não têm padrão (cetim ganha brilho no sombreamento). */
function fabricDefs(id, pattern, base, accent) {
  const a = accent || (isDark(base) ? mix(base, "#FFFFFF", 0.55) : mix(base, "#000000", 0.45));
  const dark = mix(base, "#000000", 0.25);
  const light = mix(base, "#FFFFFF", 0.35);
  switch (pattern) {
    case "floral": {
      const leaf = isDark(base) ? "#6E8F6A" : "#7FA07A";
      const flower = (x, y, r, c) =>
        [0, 72, 144, 216, 288].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return `<circle cx="${(x + Math.cos(rad) * r).toFixed(1)}" cy="${(y + Math.sin(rad) * r).toFixed(1)}" r="${(r * 0.78).toFixed(1)}" fill="${c}"/>`;
        }).join("") + `<circle cx="${x}" cy="${y}" r="${(r * 0.55).toFixed(1)}" fill="#F2D27A"/>`;
      return `<pattern id="${id}" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="${base}"/>
        <ellipse cx="34" cy="52" rx="9" ry="4" fill="${leaf}" transform="rotate(35 34 52)"/><ellipse cx="72" cy="16" rx="8" ry="3.5" fill="${leaf}" transform="rotate(-30 72 16)"/>
        ${flower(22, 24, 6, a)}${flower(66, 62, 7.5, mix(a, "#FFFFFF", 0.25))}${flower(80, 88, 4, a)}${flower(8, 80, 4.5, mix(a, "#FFFFFF", 0.35))}</pattern>`;
    }
    case "poa":
      return `<pattern id="${id}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${base}"/><circle cx="11" cy="11" r="5.5" fill="${a}"/><circle cx="33" cy="33" r="5.5" fill="${a}"/></pattern>`;
    case "listrado":
      return `<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="${base}"/><rect width="13" height="30" fill="${a}"/></pattern>`;
    case "jeans":
      return `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="9" height="9" fill="${base}"/><rect width="3" height="9" fill="${light}" opacity="0.35"/><rect x="6" width="1" height="9" fill="${dark}" opacity="0.4"/></pattern>`;
    case "canelado":
      return `<pattern id="${id}" width="11" height="11" patternUnits="userSpaceOnUse"><rect width="11" height="11" fill="${base}"/><rect width="4" height="11" fill="${dark}" opacity="0.45"/><rect x="5" width="2" height="11" fill="${light}" opacity="0.25"/></pattern>`;
    case "linho":
      return `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${base}"/><path d="M0 2h7M0 5.5h7" stroke="${dark}" stroke-width="0.7" opacity="0.35"/><path d="M2.5 0v7" stroke="${light}" stroke-width="0.7" opacity="0.45"/></pattern>`;
    case "plissado":
      return `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><linearGradient id="${id}-g" x1="0" x2="1"><stop offset="0" stop-color="${light}"/><stop offset="0.55" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient><rect width="22" height="22" fill="url(#${id}-g)"/></pattern>`;
    case "trico":
      return `<pattern id="${id}" width="26" height="22" patternUnits="userSpaceOnUse"><rect width="26" height="22" fill="${base}"/><path d="M2 4 L13 14 L24 4 M2 12 L13 22 L24 12" fill="none" stroke="${dark}" stroke-width="2.4" opacity="0.4"/><path d="M2 1 L13 11 L24 1" fill="none" stroke="${light}" stroke-width="1.4" opacity="0.5"/></pattern>`;
    case "tropical":
      return `<pattern id="${id}" width="130" height="130" patternUnits="userSpaceOnUse"><rect width="130" height="130" fill="${base}"/>
        <g fill="${a}"><path d="M20 90 Q30 40 70 30 Q55 70 20 90Z"/><path d="M80 120 Q100 80 128 86 Q112 118 80 120Z" opacity="0.85"/></g>
        <g fill="${mix(a, "#000000", 0.25)}"><path d="M95 40 Q110 10 125 14 Q120 40 95 40Z"/><path d="M5 20 Q20 5 35 12 Q25 28 5 20Z"/></g>
        <circle cx="58" cy="100" r="7" fill="#E9825F"/><circle cx="110" cy="62" r="5" fill="#F2C14E"/></pattern>`;
    default:
      return "";
  }
}

// ---------------------------------------------------------------- peças (coordenadas locais, centro em x=0)

/**
 * Cada peça: `body` (caminhos com o tecido), `trim` (golas, cós, bolsos: mesmo tecido, contorno próprio),
 * `lines` (costuras e dobras), `dots` (botões), `front`/`back` (detalhes que só aparecem de um lado), `box` [x0,y0,x1,y1].
 */
const P = {
  "vestido-alcinha": () => ({
    box: [-235, 0, 235, 830],
    straps: ["M-70 0 L-80 98", "M70 0 L80 98"],
    body: ["M-80 95 Q0 128 80 95 L96 290 L232 780 Q0 832 -232 780 L-96 290 Z"],
    lines: ["M-96 290 Q0 312 96 290", "M-40 312 L-95 795", "M25 314 L45 808", "M75 306 L160 792"],
    front: [{ d: "M-14 300 q14 -16 28 0 q-14 16 -28 0 Z", fill: true }],
    back: ["M0 112 L0 300"],
  }),
  "vestido-curto": () => ({
    box: [-255, 0, 255, 570],
    straps: ["M-70 0 L-80 98", "M70 0 L80 98"],
    body: ["M-80 95 Q0 128 80 95 L96 280 L250 520 Q0 568 -250 520 L-96 280 Z"],
    lines: ["M-96 280 Q0 300 96 280", "M-35 300 L-110 535", "M30 302 L70 545", "M80 294 L190 528"],
    back: ["M0 112 L0 290"],
  }),
  "vestido-ciganinha": () => ({
    box: [-262, 55, 262, 905],
    body: ["M-150 60 Q0 96 150 60 L230 110 Q250 165 200 180 L140 152 L120 300 L262 860 Q0 906 -262 860 L-120 300 L-140 152 L-200 180 Q-250 165 -230 110 Z"],
    lines: ["M-148 74 Q0 108 148 74", "M-120 300 Q0 318 120 300", "M-208 612 Q0 640 208 612", "M-60 320 L-130 870", "M40 322 L60 890", "M95 316 L200 872"],
    dashed: ["M-150 66 Q0 102 150 66", "M-118 306 Q0 324 118 306", "M200 180 L140 152", "M-200 180 L-140 152"],
  }),
  "vestido-tubinho": () => ({
    box: [-130, 0, 130, 585],
    body: ["M-60 0 Q0 46 60 0 L106 16 Q95 72 112 112 Q90 250 102 300 Q126 420 118 562 Q0 584 -118 562 Q-126 420 -102 300 Q-90 250 -112 112 Q-95 72 -106 16 Z"],
    lines: ["M-60 0 Q0 46 60 0"],
    back: ["M0 30 L0 260"],
  }),
  "vestido-chemise": () => ({
    box: [-218, -16, 218, 800],
    body: ["M-55 0 L55 0 L150 35 L216 135 L172 166 L136 120 L126 300 L202 760 Q0 800 -202 760 L-126 300 L-136 120 L-172 166 L-216 135 L-150 35 Z"],
    trim: ["M-55 0 L0 58 L55 0 L42 -16 L0 30 L-42 -16 Z", "M-128 292 L128 292 L130 318 L-130 318 Z"],
    lines: ["M-60 420 L-60 470 L-110 470", "M60 420 L60 470 L110 470", "M0 58 L0 292", "M0 318 L0 760"],
    front: [{ d: "M118 300 q40 40 20 120 M126 306 q20 50 -10 118", fill: false }],
    dots: [[0, 100], [0, 165], [0, 230], [0, 370], [0, 450], [0, 530], [0, 610]],
  }),
  "vestido-tomara": () => ({
    box: [-245, 22, 245, 930],
    body: ["M-102 40 Q-52 22 0 46 Q52 22 102 40 L110 250 L242 880 Q0 928 -242 880 L-110 250 Z"],
    lines: ["M-110 250 Q0 266 110 250", "M118 520 L150 886", "M-55 270 L-120 892", "M20 272 L30 905"],
    back: ["M0 50 L0 250"],
  }),
  "saia-midi": () => ({
    box: [-252, 0, 252, 562],
    trim: ["M-120 0 L120 0 L122 46 L-122 46 Z"],
    body: ["M-122 46 L122 46 L252 520 Q0 562 -252 520 Z"],
    lines: ["M-50 52 L-130 540", "M20 52 L40 556", "M85 50 L185 530"],
    back: ["M0 0 L0 130"],
  }),
  "saia-transpassada": () => ({
    box: [-205, 0, 205, 548],
    trim: ["M-120 0 L120 0 L122 44 L-122 44 Z"],
    body: ["M-122 44 L122 44 L205 520 Q40 548 -165 520 Z"],
    lines: ["M122 44 Q70 250 -30 536", "M112 70 q-20 10 -30 30", "M115 95 q-22 14 -34 36", "M118 125 q-24 16 -36 40"],
    back: ["M0 0 L0 120"],
  }),
  "saia-cargo": () => ({
    box: [-200, 0, 200, 350],
    trim: ["M-130 0 L130 0 L132 48 L-132 48 Z", "M128 145 L188 140 L200 262 L140 268 Z", "M-128 145 L-188 140 L-200 262 L-140 268 Z", "M126 138 L190 132 L192 168 L130 173 Z", "M-126 138 L-190 132 L-192 168 L-130 173 Z"],
    body: ["M-132 48 L132 48 L178 332 Q0 350 -178 332 Z"],
    lines: ["M8 48 L8 160 Q8 180 -20 186", "M-100 60 Q-70 110 -40 120", "M100 60 Q70 110 40 120"],
    dashed: ["M-176 322 Q0 340 176 322", "M-128 40 L128 40"],
    frayed: [-178, 332, 178],
    back: ["M-90 90 L-30 90 L-34 160 L-86 165 Z", "M90 90 L30 90 L34 160 L86 165 Z"],
  }),
  "saia-plissada": () => ({
    box: [-242, 0, 242, 592],
    trim: ["M-120 0 L120 0 L122 44 L-122 44 Z"],
    body: ["M-122 44 L122 44 L242 560 Q0 592 -242 560 Z"],
    lines: Array.from({ length: 13 }, (_, i) => {
      const x = -110 + i * (220 / 12);
      return `M${x.toFixed(1)} 46 L${(x * 2.05).toFixed(1)} ${(560 + 20 * Math.cos((x / 120) * 1.4)).toFixed(1)}`;
    }),
  }),
  "cropped-corselet": () => ({
    box: [-132, -40, 132, 258],
    straps: ["M-88 22 L-80 -40", "M88 22 L80 -40"],
    body: ["M-130 40 Q-65 0 0 46 Q65 0 130 40 L122 232 Q0 258 -122 232 Z"],
    lines: ["M0 46 L0 246", "M-82 28 L-78 236", "M82 28 L78 236", "M-42 32 Q-38 140 -40 244", "M42 32 Q38 140 40 244"],
    back: ["M0 40 L0 248"],
  }),
  "cropped-frente-unica": () => ({
    box: [-132, -40, 132, 300],
    straps: ["M-18 6 L-62 -36", "M18 6 L62 -40"],
    body: ["M-24 8 L24 8 L130 180 L120 280 Q0 300 -120 280 L-130 180 Z"],
    hole: "M0 74 m-22 0 a22 40 0 1 0 44 0 a22 40 0 1 0 -44 0",
    lines: ["M-24 8 L24 8"],
  }),
  "cropped-amarrar": () => ({
    box: [-142, -40, 142, 265],
    straps: ["M-14 4 L-58 -36", "M14 4 L58 -40"],
    body: ["M-18 4 L18 4 L142 230 Q0 262 -142 230 Z"],
    lines: ["M-18 4 L18 4"],
  }),
  "blusa-ombro": () => ({
    box: [-238, 38, 238, 352],
    body: ["M-200 44 Q0 78 200 44 L236 124 Q220 152 190 146 L150 122 L146 330 Q0 352 -146 330 L-150 122 L-190 146 Q-220 152 -236 124 Z"],
    trim: ["M-206 40 Q0 76 206 40 L218 112 Q180 132 150 124 Q100 150 50 138 Q0 158 -50 138 Q-100 150 -150 124 Q-180 132 -218 112 Z"],
    dashed: ["M-204 50 Q0 84 204 50"],
  }),
  camisa: () => ({
    box: [-262, -16, 262, 440],
    body: ["M-58 0 L58 0 L150 30 L262 330 L212 352 L142 142 L140 420 Q0 440 -140 420 L-142 142 L-212 352 L-262 330 L-150 30 Z"],
    trim: ["M-58 0 L0 56 L58 0 L44 -16 L0 30 L-44 -16 Z", "M210 336 L262 316 L272 344 L218 366 Z", "M-210 336 L-262 316 L-272 344 L-218 366 Z"],
    lines: ["M0 56 L0 428", "M-148 34 Q-140 90 -142 142", "M148 34 Q140 90 142 142"],
    dots: [[12, 92], [12, 160], [12, 228], [12, 296], [12, 364]],
  }),
  camiseta: () => ({
    box: [-216, 0, 216, 386],
    body: ["M-60 0 Q0 40 60 0 L150 25 L216 110 L166 142 L135 106 L130 370 Q0 386 -130 370 L-135 106 L-166 142 L-216 110 L-150 25 Z"],
    accentTrim: ["M-60 0 L0 74 L60 0 L46 0 L0 56 L-46 0 Z", "M196 86 L216 110 L166 142 L150 122 Z", "M-196 86 L-216 110 L-166 142 L-150 122 Z"],
    back: [],
  }),
  colete: () => ({
    box: [-142, 0, 142, 402],
    body: ["M-58 0 L-22 0 L0 150 L22 0 L58 0 L136 40 Q120 110 142 160 L136 362 L0 400 L-136 362 L-142 160 Q-120 110 -136 40 Z"],
    lines: ["M0 150 L0 400", "M-110 250 L-60 246", "M110 250 L60 246"],
    dots: [[0, 190], [0, 250], [0, 310]],
    back: ["M0 10 L0 395", "M-70 220 L-40 380", "M70 220 L40 380"],
  }),
  blazer: () => ({
    box: [-232, 0, 232, 582],
    body: ["M-70 0 L70 0 L172 40 L232 420 L182 432 L152 182 L152 560 L0 582 L-152 560 L-152 182 L-182 432 L-232 420 L-172 40 Z"],
    trim: ["M-70 0 L-100 62 L-62 92 L-8 292 L0 300 L0 236 L-48 2 Z", "M70 0 L100 62 L62 92 L8 292 L0 300 L0 236 L48 2 Z", "M-140 400 L-70 398 L-70 420 L-140 422 Z", "M140 400 L70 398 L70 420 L140 422 Z"],
    lines: ["M0 300 L0 578", "M-150 46 Q-140 110 -152 182", "M150 46 Q140 110 152 182"],
    dots: [[0, 340]],
    back: ["M0 20 L0 578", "M-60 0 Q0 26 60 0"],
  }),
  "short-alfaiataria": () => ({
    box: [-172, 0, 172, 272],
    trim: ["M-130 0 L130 0 L132 46 L-132 46 Z"],
    belt: "M-134 12 L134 12 L134 34 L-134 34 Z",
    body: ["M-132 46 L132 46 L172 262 L22 272 L0 172 L-22 272 L-172 262 Z"],
    lines: ["M8 46 L8 150", "M-70 48 L-74 120", "M70 48 L74 120", "M-112 60 Q-90 100 -60 110", "M112 60 Q90 100 60 110"],
  }),
  "short-cargo": () => ({
    box: [-200, 0, 200, 282],
    trim: ["M-130 0 L130 0 L132 46 L-132 46 Z", "M138 130 L192 128 L200 228 L146 232 Z", "M-138 130 L-192 128 L-200 228 L-146 232 Z"],
    body: ["M-132 46 L132 46 L176 262 L22 272 L0 172 L-22 272 L-176 262 Z"],
    lines: ["M8 46 L8 150", "M-110 60 Q-80 100 -50 110", "M110 60 Q80 100 50 110"],
    dashed: ["M-128 40 L128 40"],
    frayed: [-176, 262, -22, 22, 272, 176],
  }),
  "calca-pantalona": () => ({
    box: [-194, 0, 194, 726],
    trim: ["M-130 0 L130 0 L132 46 L-132 46 Z"],
    body: ["M-132 46 L132 46 L194 720 L30 724 L0 232 L-30 724 L-194 720 Z"],
    lines: ["M8 46 L8 160", "M-70 48 L-110 720", "M70 48 L110 720", "M-112 60 Q-90 100 -60 110", "M112 60 Q90 100 60 110"],
  }),
  "calca-wide": () => ({
    box: [-194, 0, 194, 726],
    trim: ["M-130 0 L130 0 L132 46 L-132 46 Z"],
    body: ["M-132 46 L132 46 L194 720 L30 724 L0 232 L-30 724 L-194 720 Z"],
    lines: ["M8 46 L8 160 Q8 180 -18 188", "M-118 52 Q-95 110 -55 118", "M118 52 Q95 110 55 118"],
    dashed: ["M-128 40 L128 40", "M-188 704 L-34 708", "M188 704 L34 708"],
    back: ["M-100 110 L-40 108 L-44 180 L-96 186 Z", "M100 110 L40 108 L44 180 L96 186 Z"],
  }),
  "calca-pantacourt": () => ({
    box: [-188, 0, 188, 524],
    trim: ["M-130 0 L130 0 L132 46 L-132 46 Z"],
    body: ["M-132 46 L132 46 L186 520 L26 522 L0 222 L-26 522 L-186 520 Z"],
    lines: ["M-60 48 L-100 518", "M60 48 L100 518"],
    dashed: ["M-128 16 L128 16", "M-128 32 L128 32"],
    front: [{ d: "M-10 26 q-30 40 -18 90 M10 26 q30 40 18 96", fill: false }],
  }),
  macacao: () => ({
    box: [-205, 0, 205, 906],
    straps: ["M-70 0 L-80 98", "M70 0 L80 98"],
    body: ["M-80 95 Q0 128 80 95 L102 300 L204 900 L32 904 L0 480 L-32 904 L-204 900 L-102 300 Z"],
    trim: ["M-106 288 L106 288 L108 318 L-108 318 Z"],
    lines: ["M-70 322 L-120 896", "M70 322 L120 896"],
    front: [{ d: "M90 300 q40 60 14 160 M100 306 q20 70 -12 150", fill: false }],
    back: ["M0 112 L0 290"],
  }),
  macaquinho: () => ({
    box: [-165, 0, 165, 532],
    straps: ["M-70 0 L-80 98", "M70 0 L80 98"],
    body: ["M-80 95 Q0 128 80 95 L100 300 L164 520 L22 530 L0 440 L-22 530 L-164 520 L-100 300 Z"],
    lines: ["M-100 300 Q0 318 100 300", "M-100 340 Q-80 380 -50 390", "M100 340 Q80 380 50 390"],
    dashed: ["M-98 306 Q0 324 98 306"],
    back: ["M0 112 L0 300"],
  }),
};

// Conjuntos: duas peças, uma sobre a outra.
const SETS = {
  "conjunto-colete-calca": [["colete", 0], ["calca-pantalona", 360]],
  "conjunto-cropped-saia": [["cropped-alcinha", 0], ["saia-midi-fenda", 250]],
  "conjunto-camisa-short": [["camisa-curta", 0], ["short-elastico", 360]],
  "conjunto-trico": [["cropped-manguinha", 0], ["saia-midi", 250]],
};
Object.assign(P, {
  "cropped-alcinha": () => ({
    box: [-125, -60, 125, 230],
    straps: ["M-70 -60 L-80 30", "M70 -60 L80 30"],
    body: ["M-82 26 Q0 60 82 26 L118 120 L110 220 Q0 236 -110 220 L-118 120 Z"],
    lines: ["M-108 214 Q0 230 108 214"],
  }),
  "saia-midi-fenda": () => ({
    box: [-200, 0, 200, 560],
    trim: ["M-120 0 L120 0 L122 44 L-122 44 Z"],
    body: ["M-122 44 L122 44 L198 530 Q0 556 -198 530 Z"],
    lines: ["M80 330 L110 540", "M-60 50 L-110 540"],
  }),
  "camisa-curta": () => ({
    box: [-220, -16, 220, 420],
    body: ["M-58 0 L58 0 L150 30 L220 150 L170 178 L142 142 L140 400 Q0 420 -140 400 L-142 142 L-170 178 L-220 150 L-150 30 Z"],
    trim: ["M-58 0 L0 56 L58 0 L44 -16 L0 30 L-44 -16 Z"],
    lines: ["M0 56 L0 410"],
    dots: [[12, 100], [12, 180], [12, 260], [12, 340]],
  }),
  "short-elastico": () => ({
    box: [-175, 0, 175, 272],
    trim: ["M-130 0 L130 0 L132 46 L-132 46 Z"],
    body: ["M-132 46 L132 46 L174 262 L22 272 L0 172 L-22 272 L-174 262 Z"],
    dashed: ["M-128 14 L128 14", "M-128 30 L128 30"],
  }),
  "cropped-manguinha": () => ({
    box: [-200, 0, 200, 250],
    body: ["M-62 0 Q0 38 62 0 L146 24 L198 96 L156 124 L128 96 L124 236 Q0 252 -124 236 L-128 96 L-156 124 L-198 96 L-146 24 Z"],
    lines: ["M-62 0 Q0 38 62 0"],
    dashed: ["M-122 222 Q0 238 122 222"],
  }),
});

// ---------------------------------------------------------------- desenho

function pieceSvg(name, ctx, side) {
  const p = P[name]();
  const { fill, stroke, seam, accent } = ctx;
  const out = [];
  const pathEl = (d, extra = "") => `<path d="${d}" ${extra}/>`;
  for (const d of p.straps || []) out.push(pathEl(d, `fill="none" stroke="${stroke}" stroke-width="7" stroke-linecap="round"`), pathEl(d, `fill="none" stroke="${ctx.solid}" stroke-width="4" stroke-linecap="round"`));
  for (const d of p.body) {
    out.push(pathEl(d, `fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"`));
    out.push(pathEl(d, `fill="url(#shade)"`));
    if (ctx.sheen) out.push(pathEl(d, `fill="url(#sheen)"`));
  }
  if (p.hole) out.push(pathEl(p.hole, `fill="#F7E7E4" stroke="${stroke}" stroke-width="2.5"`));
  for (const d of p.trim || []) out.push(pathEl(d, `fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"`), pathEl(d, `fill="url(#shade)"`));
  for (const d of p.accentTrim || []) out.push(pathEl(d, `fill="${accent}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"`));
  if (p.belt) out.push(pathEl(p.belt, `fill="${ctx.beltFill}" stroke="${stroke}" stroke-width="2"`), `<rect x="-16" y="8" width="32" height="30" rx="4" fill="none" stroke="#C9A24B" stroke-width="5"/>`);
  for (const d of p.lines || []) out.push(pathEl(d, `fill="none" stroke="${seam}" stroke-width="2.2" stroke-linecap="round"`));
  for (const d of p.dashed || []) out.push(pathEl(d, `fill="none" stroke="${seam}" stroke-width="2" stroke-dasharray="7 6"`));
  if (p.frayed) {
    const [x0, y0, ...rest] = p.frayed;
    const segs = rest.length === 1 ? [[x0, y0, rest[0], y0]] : [[x0, y0, rest[0], rest[2]], [rest[1], rest[2], rest[3], y0]];
    for (const [a, ay, b, by] of segs) {
      const ticks = [];
      for (let i = 0; i <= 18; i++) {
        const x = a + ((b - a) * i) / 18;
        const y = ay + ((by - ay) * i) / 18;
        ticks.push(`M${x.toFixed(1)} ${y.toFixed(1)} l${(i % 2 ? 2 : -2)} 12`);
      }
      out.push(pathEl(ticks.join(" "), `stroke="${ctx.frayColor}" stroke-width="2.4" stroke-linecap="round" fill="none"`));
    }
  }
  if (side === "frente") {
    for (const f of p.front || []) out.push(pathEl(f.d, f.fill ? `fill="${stroke}" stroke="${stroke}" stroke-width="2"` : `fill="none" stroke="${stroke}" stroke-width="5" stroke-linecap="round"`));
    for (const [x, y] of p.dots || []) out.push(`<circle cx="${x}" cy="${y}" r="7.5" fill="${ctx.button}" stroke="${stroke}" stroke-width="1.6"/><circle cx="${x - 2}" cy="${y}" r="1.2" fill="${stroke}"/><circle cx="${x + 2}" cy="${y}" r="1.2" fill="${stroke}"/>`);
  } else {
    for (const d of p.back || []) out.push(pathEl(d, `fill="none" stroke="${seam}" stroke-width="2.4" stroke-dasharray="${d.includes("Z") ? "0" : "4 4"}"`));
  }
  return { svg: out.join(""), box: p.box };
}

/** Coloca a peça (ou o conjunto) dentro de um retângulo, mantendo a proporção. */
function placed(kind, ctx, side, area) {
  const parts = SETS[kind] ? SETS[kind] : [[kind, 0]];
  const drawn = parts.map(([name, dy]) => ({ ...pieceSvg(name, ctx, side), dy }));
  const x0 = Math.min(...drawn.map((d) => d.box[0]));
  const x1 = Math.max(...drawn.map((d) => d.box[2]));
  const y0 = Math.min(...drawn.map((d) => d.box[1] + d.dy));
  const y1 = Math.max(...drawn.map((d) => d.box[3] + d.dy));
  const [ax, ay, aw, ah] = area;
  const s = Math.min(aw / (x1 - x0), ah / (y1 - y0));
  const tx = ax + aw / 2 - ((x0 + x1) / 2) * s;
  const ty = ay + ah / 2 - ((y0 + y1) / 2) * s;
  // A peça de baixo vem primeiro: a de cima fica por cima (blusa sobre o cós).
  const body = [...drawn].reverse().map((d) => `<g transform="translate(0 ${d.dy})">${d.svg}</g>`).join("");
  return { g: `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})">${body}</g>`, bottom: ty + y1 * s, top: ty + y0 * s, left: tx + x0 * s, right: tx + x1 * s };
}

const background = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF3F1"/><stop offset="1" stop-color="#F2DEDA"/></linearGradient>
  <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.16"/><stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.16"/></linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0.3" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0.32"/><stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
  <radialGradient id="floor"><stop offset="0" stop-color="#7A3E4C" stop-opacity="0.22"/><stop offset="1" stop-color="#7A3E4C" stop-opacity="0"/></radialGradient>
</defs><rect width="${W}" height="${H}" fill="url(#bg)"/>`;

/** Etiqueta de papel "Zizi" pendurada por um barbante: a marca da loja em todas as artes. */
function hangTag(x, y, anchorX, anchorY) {
  return `<path d="M${anchorX} ${anchorY} Q${(anchorX + x) / 2 + 20} ${(anchorY + y) / 2 - 30} ${x} ${y}" fill="none" stroke="#B9857E" stroke-width="2"/>
  <g transform="translate(${x} ${y}) rotate(12)"><path d="M-34 0 L34 0 L34 92 L-34 92 Z" fill="#E8A3A8"/><path d="M-34 0 L0 -22 L34 0 Z" fill="#E8A3A8"/>
  <circle cx="0" cy="-6" r="5" fill="#FBF3F1"/><text x="0" y="46" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="30" fill="#FFFFFF">Zizi</text>
  <text x="0" y="70" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" letter-spacing="3" fill="#FFFFFF">MODAS</text></g>`;
}

const label = (text) =>
  `<text x="${W / 2}" y="${H - 34}" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" letter-spacing="5" fill="#9A6B72">${text}</text>`;

function context(color, pattern, patternId) {
  const solid = color.hex;
  const dark = isDark(solid);
  return {
    solid,
    fill: pattern && pattern !== "cetim" ? `url(#${patternId})` : solid,
    stroke: dark ? mix(solid, "#000000", 0.55) : mix(solid, "#2A1A1F", 0.55),
    seam: dark ? "rgba(255,255,255,0.32)" : "rgba(42,26,31,0.28)",
    accent: color.accent || mix(solid, "#FFFFFF", 0.6),
    button: dark ? mix(solid, "#FFFFFF", 0.25) : mix(solid, "#2A1A1F", 0.25),
    beltFill: dark ? mix(solid, "#000000", 0.25) : mix(solid, "#2A1A1F", 0.15),
    frayColor: mix(solid, "#FFFFFF", 0.55),
    sheen: pattern === "cetim" || pattern === "plissado",
  };
}

function garmentView(product, color, view) {
  const patternId = "fabric";
  const defs = product.art.pattern ? fabricDefs(patternId, product.art.pattern, color.hex, color.accent) : "";
  const ctx = context(color, product.art.pattern, patternId);
  let content = "";
  if (view === "detalhe") {
    // Amostra do tecido dobrada, com costura e a etiqueta bordada da loja.
    // Tecido ampliado; o jeans já tem `patternTransform` (diagonal), então a escala entra junto.
    const big = defs.includes(`id="${patternId}" width`) && defs.includes("patternTransform=\"")
      ? defs.replace('patternTransform="', 'patternTransform="scale(2.4) ')
      : defs.replace(`id="${patternId}"`, `id="${patternId}" patternTransform="scale(2.4)"`);
    const fill = product.art.pattern && product.art.pattern !== "cetim" ? `url(#${patternId})` : color.hex;
    content = `<defs>${big}</defs><ellipse cx="400" cy="900" rx="330" ry="40" fill="url(#floor)"/>
      <path d="M110 120 L690 120 L690 760 L520 880 L110 880 Z" fill="${fill}" stroke="${ctx.stroke}" stroke-width="3"/>
      <path d="M110 120 L690 120 L690 760 L520 880 L110 880 Z" fill="url(#shade)"/>${ctx.sheen ? `<path d="M110 120 L690 120 L690 760 L520 880 L110 880 Z" fill="url(#sheen)"/>` : ""}
      <path d="M690 760 L520 880 L560 740 Z" fill="${mix(color.hex, "#000000", 0.2)}" stroke="${ctx.stroke}" stroke-width="3"/>
      <path d="M150 160 L650 160 L650 720" fill="none" stroke="${ctx.seam}" stroke-width="3" stroke-dasharray="10 8"/>
      <g transform="translate(170 190)"><rect width="190" height="70" rx="4" fill="#E8A3A8"/><rect x="6" y="6" width="178" height="58" rx="2" fill="none" stroke="#FBF3F1" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="95" y="40" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="30" fill="#FFFFFF">Zizi</text><text x="95" y="57" text-anchor="middle" font-family="Arial" font-size="10" letter-spacing="3" fill="#FFFFFF">MODAS</text></g>`;
    return svgDoc(content, "DETALHE DO TECIDO");
  }
  const area = [140, 90, 520, 800];
  const g = placed(product.art.kind, ctx, view, area);
  content = `${defs ? `<defs>${defs}</defs>` : ""}<ellipse cx="400" cy="${Math.min(940, g.bottom + 18).toFixed(0)}" rx="${((g.right - g.left) / 2 + 30).toFixed(0)}" ry="28" fill="url(#floor)"/>${g.g}`;
  if (view === "frente") content += hangTag(Math.min(700, g.right + 40), g.top + 70, g.right - 30, g.top + 30);
  return svgDoc(content, view === "frente" ? "FRENTE" : "COSTAS");
}

// ---------------------------------------------------------------- presentes

function accessoryView(product, color, view) {
  const c = color.hex;
  const dark = mix(c, "#000000", 0.35);
  const light = mix(c, "#FFFFFF", 0.35);
  const gold = "#C9A24B";
  const kind = product.art.kind;
  if (view === "presente") {
    return svgDoc(`<ellipse cx="400" cy="860" rx="290" ry="34" fill="url(#floor)"/>
      <path d="M170 430 L630 430 L630 840 L170 840 Z" fill="#E8A3A8"/><path d="M170 430 L630 430 L630 840 L170 840 Z" fill="url(#shade)"/>
      <path d="M150 360 L650 360 L650 440 L150 440 Z" fill="#DE8D95"/><rect x="372" y="360" width="56" height="480" fill="#8E2A44"/><rect x="150" y="380" width="500" height="40" fill="#8E2A44" opacity="0"/>
      <path d="M400 360 C320 260 250 300 300 350 C330 380 380 370 400 360 Z" fill="#8E2A44"/><path d="M400 360 C480 260 550 300 500 350 C470 380 420 370 400 360 Z" fill="#8E2A44"/>
      <circle cx="400" cy="360" r="20" fill="#6E1F33"/>
      <g transform="translate(470 560) rotate(-8)"><rect width="150" height="96" rx="6" fill="#FBF3F1"/><text x="75" y="52" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="34" fill="#8E2A44">Zizi</text><text x="75" y="76" text-anchor="middle" font-family="Arial" font-size="11" letter-spacing="3" fill="#8E2A44">PRESENTES</text></g>`, "EMBALAGEM DE PRESENTE");
  }
  const zoom = view === "detalhe";
  let art = "";
  if (kind === "bolsa") {
    art = `<path d="M-110 58 Q0 -130 110 58" fill="none" stroke="${dark}" stroke-width="16" stroke-linecap="round"/><path d="M-110 58 Q0 -130 110 58" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/>
      <path d="M-200 120 Q-210 60 -150 55 L150 55 Q210 60 200 120 L190 250 Q185 292 140 292 L-140 292 Q-185 292 -190 250 Z" fill="${c}" stroke="${dark}" stroke-width="3"/>
      <path d="M-200 120 Q-210 60 -150 55 L150 55 Q210 60 200 120 L190 250 Q185 292 140 292 L-140 292 Q-185 292 -190 250 Z" fill="url(#shade)"/>
      <path d="M-203 92 Q0 210 203 92 L202 70 Q0 56 -202 70 Z" fill="${mix(c, "#000000", 0.12)}" stroke="${dark}" stroke-width="3"/>
      <path d="M-190 100 Q0 210 190 100" fill="none" stroke="${light}" stroke-width="2" stroke-dasharray="6 5"/><circle cx="0" cy="150" r="16" fill="${gold}" stroke="${mix(gold, "#000000", 0.3)}" stroke-width="3"/>`;
  } else if (kind === "kit-lenco") {
    const flowers = [[-60, 120], [40, 70], [90, 210], [-110, 240], [0, 300], [-20, 190]].map(([x, y]) => [0, 72, 144, 216, 288].map((d) => `<circle cx="${(x + Math.cos((d * Math.PI) / 180) * 13).toFixed(1)}" cy="${(y + Math.sin((d * Math.PI) / 180) * 13).toFixed(1)}" r="10" fill="${color.accent}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="7" fill="${gold}"/>`).join("");
    art = `<path d="M0 0 L240 200 L0 400 L-240 200 Z" fill="${c}" stroke="${dark}" stroke-width="3"/>${flowers}<path d="M0 0 L240 200 L0 400 L-240 200 Z" fill="url(#sheen)"/><path d="M0 22 L214 200 L0 378 L-214 200 Z" fill="none" stroke="${color.accent}" stroke-width="3"/>
      <g transform="translate(-50 420)"><circle r="16" fill="none" stroke="${gold}" stroke-width="6"/><path d="M0 16 L0 40" stroke="${gold}" stroke-width="4"/><path d="M0 40 q-18 28 0 46 q18 -18 0 -46 Z" fill="${gold}"/></g>
      <g transform="translate(50 420)"><circle r="16" fill="none" stroke="${gold}" stroke-width="6"/><path d="M0 16 L0 40" stroke="${gold}" stroke-width="4"/><path d="M0 40 q-18 28 0 46 q18 -18 0 -46 Z" fill="${gold}"/></g>`;
  } else {
    const links = Array.from({ length: 34 }, (_, i) => {
      const t = i / 33;
      const x = -200 + 400 * t;
      const y = 380 * t * (1 - t) * 1.6;
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="4.5" fill="none" stroke="${c}" stroke-width="3" transform="rotate(${(Math.atan2(1.6 * 380 * (1 - 2 * t), 400) * 180 / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }).join("");
    art = `<rect x="-270" y="-60" width="540" height="420" rx="30" fill="#3A1E26"/><rect x="-270" y="-60" width="540" height="420" rx="30" fill="url(#shade)"/>${links}
      <path d="M0 152 L0 176" stroke="${c}" stroke-width="4"/><path d="M0 176 q-30 46 0 76 q30 -30 0 -76 Z" fill="${c}" stroke="${dark}" stroke-width="2"/><path d="M-6 196 q-8 18 2 30" stroke="#FFF3D0" stroke-width="3" fill="none"/>
      ${[-170, 170].map((x) => `<g transform="translate(${x} 250)"><circle r="12" fill="none" stroke="${c}" stroke-width="5"/><path d="M0 12 L0 30" stroke="${c}" stroke-width="3"/><path d="M0 30 q-20 32 0 52 q20 -20 0 -52 Z" fill="${c}" stroke="${dark}" stroke-width="2"/></g>`).join("")}`;
  }
  const scale = zoom ? 1.75 : 1.15;
  const shift = zoom ? 330 : 360;
  return svgDoc(`<ellipse cx="400" cy="${zoom ? 930 : 800}" rx="300" ry="36" fill="url(#floor)"/><g transform="translate(400 ${shift}) scale(${scale}) translate(0 ${zoom ? -120 : -150})">${art}</g>${zoom ? "" : hangTag(660, 240, 560, 190)}`, zoom ? "DETALHE" : "PEÇA");
}

function svgDoc(content, caption) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">${background}${content}${label(caption)}</svg>`;
}

// ---------------------------------------------------------------- saída

const SEED = loadSeed();
fs.mkdirSync(OUT, { recursive: true });
for (const file of fs.readdirSync(OUT)) if (file.endsWith(".svg")) fs.unlinkSync(path.join(OUT, file));
let count = 0;
for (const product of SEED) {
  const accessory = product.category === "presentes";
  const views = accessory ? ["frente", "detalhe", "presente"] : ["frente", "costas", "detalhe"];
  for (const color of product.colors) {
    for (const view of views) {
      if (!accessory && !P[product.art.kind] && !SETS[product.art.kind]) throw new Error(`Peça sem desenho: ${product.art.kind}`);
      const svg = accessory ? accessoryView(product, color, view) : garmentView(product, color, view);
      fs.writeFileSync(path.join(OUT, `${product.slug}-${slugify(color.name)}-${view}.svg`), svg.replace(/\n\s+/g, " "));
      count++;
    }
  }
}
console.log(`${count} artes em ${path.relative(ROOT, OUT)} para ${SEED.length} produtos.`);
