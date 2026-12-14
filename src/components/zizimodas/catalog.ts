/**
 * Catálogo da Zizi Modas e Presentes (@zizimodascol). A loja cadastra os produtos no painel (MongoDB, `zizi_pecas`).
 * Esta lista é a carga inicial e o plano B quando o banco não responde. Os produtos de partida são de DEMONSTRAÇÃO
 * (ver demo.ts): servem para a loja ver o catálogo funcionando e trocar pelas peças e fotos dela.
 */
import { waLink } from "@/lib/site-config";
import { DEMO_PRODUCTS } from "./demo";

export type Category = "vestidos" | "saias" | "croppeds-e-blusas" | "conjuntos" | "calcas-e-shorts" | "alfaiataria" | "macacoes" | "presentes";

export const CATEGORIES: { slug: Category; label: string; blurb: string }[] = [
  { slug: "vestidos", label: "Vestidos", blurb: "Do tubinho ao longo de festa" },
  { slug: "saias", label: "Saias", blurb: "Midi, plissada, jeans" },
  { slug: "croppeds-e-blusas", label: "Croppeds e blusas", blurb: "Corselet, frente única, camisa" },
  { slug: "conjuntos", label: "Conjuntos", blurb: "Look pronto em duas peças" },
  { slug: "calcas-e-shorts", label: "Calças e shorts", blurb: "Alfaiataria, jeans e linho" },
  { slug: "alfaiataria", label: "Alfaiataria", blurb: "Blazer e colete" },
  { slug: "macacoes", label: "Macacões", blurb: "Uma peça, look completo" },
  { slug: "presentes", label: "Presentes", blurb: "Bolsas, bijuterias e kits" },
];

export const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.label])) as Record<Category, string>;
export const isCategory = (value: unknown): value is Category => CATEGORIES.some((c) => c.slug === value);

export interface ColorOption {
  name: string;
  hex: string;
}

/** Foto do produto. Com `color`, aparece só quando essa cor está escolhida; sem, aparece em todas. */
export interface Photo {
  src: string;
  color?: string;
}

export interface Product {
  slug: string;
  name: string;
  category: Category;
  /** `null`: preço sob consulta; o pedido segue com o preço a confirmar. */
  price: number | null;
  photos: Photo[];
  colors: ColorOption[];
  /** Tamanhos disponíveis. ["U"] = tamanho único. */
  sizes: string[];
  badge?: string;
  description: string;
  /** Ficha da peça: tecido, comprimento, modelagem… */
  details: [string, string][];
}

export const STORE = {
  name: "Zizi Modas e Presentes",
  short: "Zizi Modas",
  /** Frase da própria loja, da bio do Instagram. */
  motto: "Aqui você veste e presenteia",
  path: "/lojas/zizimodas",
  instagram: "https://www.instagram.com/zizimodascol",
  instagramHandle: "@zizimodascol",
  /** WhatsApp da loja com DDI e DDD (ex.: 5541999999999). Vazio: o pedido de teste vai para a NexuSync. */
  whatsapp: "",
  /** Dias que um pedido fica guardado no painel antes de ser apagado sozinho (dados pessoais do cliente). */
  retentionDays: 180,
};

/** `true` enquanto o catálogo tem os produtos de teste ou a loja não tem WhatsApp configurado. */
export const IS_DEMO = !STORE.whatsapp;

export const painelPath = `${STORE.path}/painel`;
export const categoryPath = (slug: Category) => `${STORE.path}/categoria/${slug}`;
export const productPath = (slug: string) => `${STORE.path}/${slug}`;
/** Segmentos que não podem virar link de produto. */
export const RESERVED_SLUGS = ["painel", "fotos", "categoria"];

/** Fotos que aparecem por cor escolhida. */
export const MAX_PHOTOS = 5;
/** Fotos guardadas por produto, somando todas as cores. */
export const MAX_PRODUCT_PHOTOS = 20;
export const MAX_QTY = 10;
export const TEXT_MAX = 120;
export const PHONE_MAX = 20;

export const LETTER_SIZES = ["PP", "P", "M", "G", "GG", "XG"];
export const NUMBER_SIZES = ["34", "36", "38", "40", "42", "44", "46", "48"];
export const ONE_SIZE = "U";
export const ALL_SIZES = [...LETTER_SIZES, ...NUMBER_SIZES, ONE_SIZE];
export const sizeLabel = (size: string) => (size === ONE_SIZE ? "Tamanho único" : `Tamanho ${size}`);

/** Na demonstração, a conversa vai para a NexuSync; com o número da loja, vai direto para ela. */
export const storeWhatsApp = (message: string) =>
  STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}` : waLink(`[Teste do catálogo ${STORE.short}]\n\n${message}`);

// ---------- guia de tamanhos

/**
 * Tabela de referência das medidas do corpo, em centímetros. Medidas de TESTE: a loja ajusta à modelagem dela.
 * A numeração (36, 38…) vale para jeans e alfaiataria.
 */
export const SIZE_GUIDE = [
  { size: "PP", number: "36", bust: [80, 84], waist: [62, 66], hips: [88, 92] },
  { size: "P", number: "38", bust: [84, 88], waist: [66, 70], hips: [92, 96] },
  { size: "M", number: "40", bust: [88, 94], waist: [70, 76], hips: [96, 102] },
  { size: "G", number: "42", bust: [94, 100], waist: [76, 82], hips: [102, 108] },
  { size: "GG", number: "44", bust: [100, 108], waist: [82, 90], hips: [108, 116] },
] as const;

export type Measures = { bust: number; waist: number; hips: number };

/** O menor tamanho em que as três medidas cabem (fica folgado em vez de apertado). Fora da tabela: `null`. */
export function sizeFor(m: Measures) {
  const index = (value: number, key: "bust" | "waist" | "hips") => SIZE_GUIDE.findIndex((row) => value <= row[key][1]);
  const picks = [index(m.bust, "bust"), index(m.waist, "waist"), index(m.hips, "hips")];
  if (picks.some((i) => i < 0)) return null;
  return SIZE_GUIDE[Math.max(...picks)];
}

/** O produto tem o tamanho da cliente (por letra ou pela numeração equivalente)? Tamanho único serve sempre. */
export function fitsSize(product: Product, size: { size: string; number: string } | null) {
  if (!size) return true;
  return product.sizes.includes(ONE_SIZE) || product.sizes.includes(size.size) || product.sizes.includes(size.number);
}

// ---------- produtos de partida (demonstração)

/** As peças de demonstração (fotos reais de /images/zizimodas/demo, preços fictícios). A loja troca pelo painel. */
export const PRODUCTS: Product[] = DEMO_PRODUCTS;

// ---------- formatos

export const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const priceLabel = (price: number | null) => (price === null ? "Preço sob consulta" : money(price));

/** As fotos da cor escolhida mais as que valem para todas, no máximo 5. */
export function photosFor(product: Product, colorName?: string) {
  return product.photos
    .filter((p) => !p.color || p.color === colorName)
    .slice(0, MAX_PHOTOS)
    .map((p) => p.src);
}

/** Foto de capa: a primeira da primeira cor. */
export const coverOf = (product: Product) => photosFor(product, product.colors[0]?.name)[0] ?? product.photos[0]?.src ?? "";

/** As artes de teste são SVG: vão sem passar pelo otimizador de imagens. */
export const isVector = (src: string) => src.endsWith(".svg");

/** "Combina com": uma peça de cada outra categoria (para montar o look), completando com o resto. */
export function relatedTo(product: Product, catalog: readonly Product[]) {
  const others = catalog.filter((p) => p.slug !== product.slug);
  const firstOfEach = others.filter((p, i) => p.category !== product.category && others.findIndex((x) => x.category === p.category) === i);
  return [...firstOfEach, ...others.filter((p) => !firstOfEach.includes(p))].slice(0, 4);
}
