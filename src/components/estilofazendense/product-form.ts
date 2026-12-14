/**
 * Formulário de produto do painel: o que o navegador edita e a validação, usada nos dois lados
 * (o navegador mostra os erros na hora; o servidor repete tudo antes de gravar).
 */
import {
  CATEGORIES, MAX_PHOTOS, MAX_PRODUCT_PHOTOS, RESERVED_SLUGS, STORE,
  type Category, type ColorOption, type Module, type Photo, type Product,
} from "./catalog";

export const LIMITS = {
  name: 80, tagline: 90, description: 900, badge: 24, highlight: 60, highlights: 6,
  colors: 6, colorName: 30, modules: 10, moduleName: 40, moduleNote: 80,
  maxPrice: 999_999, maxWidth: 10, maxCm: 400,
} as const;

/** O produto como o painel guarda: o da loja mais o estado da lista. */
export type AdminProduct = Product & { active: boolean; position: number; updatedAt: number };

/** Tudo em texto, como vem dos campos. */
export type ProductInput = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  price: string;
  width: string;
  badge: string;
  description: string;
  highlights: string;
  colors: { name: string; hex: string }[];
  photos: { src: string; color: string }[];
  modules: { name: string; h: string; w: string; d: string; note: string }[];
};

export type FieldErrors = Partial<Record<"slug" | "name" | "tagline" | "category" | "price" | "width" | "description" | "colors" | "photos" | "modules", string>>;

const numText = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value).replace(".", ","));

export function toInput(product?: Product): ProductInput {
  return {
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    tagline: product?.tagline ?? "",
    category: product?.category ?? "cozinhas",
    price: numText(product?.price),
    width: numText(product?.width),
    badge: product?.badge ?? "",
    description: product?.description ?? "",
    highlights: (product?.highlights ?? []).join("\n"),
    colors: product?.colors.map((c) => ({ ...c })) ?? [{ name: "", hex: "#F3F1EC" }],
    photos: product?.photos.map((p) => ({ src: p.src, color: p.color ?? "" })) ?? [],
    modules: (product?.modules ?? []).map((m) => ({ name: m.name, h: numText(m.size?.[0]), w: numText(m.size?.[1]), d: numText(m.size?.[2]), note: m.note ?? "" })),
  };
}

/** "Cozinha 2,79 m" → "cozinha-2-79-m". */
export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

const line = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** "1.541,90" ou "1541.9" → 1541.9. Vazio → null. Inválido → NaN. */
export function parseNumber(value: unknown): number | null {
  if (typeof value !== "string") return null;
  let text = value.replace(/[R$\sm]/gi, "").trim();
  if (!text) return null;
  // Vírgula é decimal; ponto seguido de grupos de 3 dígitos é milhar ("1.541" = mil quinhentos e quarenta e um).
  if (text.includes(",")) text = text.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, "");
  const number = Number(text);
  return Number.isFinite(number) ? number : NaN;
}

const PHOTO_SRC = new RegExp(`^(/images/estilofazendense/[^?#<>"]+\\.(?:jpe?g|png|webp)|${STORE.path}/fotos/[a-f0-9]{24})$`, "i");
const HEX = /^#[0-9a-f]{6}$/i;

/** Valida e monta o produto. Sem erros, `product` vem preenchido. */
export function fromInput(raw: ProductInput): { product?: Product; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = line(raw.name, LIMITS.name);
  const slug = line(raw.slug, 60) || slugify(name);
  const tagline = line(raw.tagline, LIMITS.tagline);
  const description = typeof raw.description === "string" ? raw.description.trim().slice(0, LIMITS.description) : "";
  const badge = line(raw.badge, LIMITS.badge);
  const category = CATEGORIES.find((c) => c === raw.category) as Category | undefined;
  const price = parseNumber(raw.price);
  const width = parseNumber(raw.width);

  if (name.length < 3) errors.name = "Escreva o nome do móvel.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || RESERVED_SLUGS.includes(slug)) errors.slug = "Use só letras minúsculas, números e hífen.";
  if (tagline.length < 3) errors.tagline = "Escreva uma linha curta sobre o móvel.";
  if (description.length < 10) errors.description = "Descreva o móvel em uma ou duas frases.";
  if (!category) errors.category = "Escolha a categoria.";
  if (price !== null && (Number.isNaN(price) || price <= 0 || price > LIMITS.maxPrice)) errors.price = "Escreva o preço em reais, como 1.541 ou 499,90. Deixe vazio para \"sob consulta\".";
  if (width !== null && (Number.isNaN(width) || width <= 0 || width > LIMITS.maxWidth)) errors.width = "Escreva a largura em metros, como 2,79. Deixe vazio se não souber.";

  const colors: ColorOption[] = [];
  for (const c of Array.isArray(raw.colors) ? raw.colors.slice(0, LIMITS.colors) : []) {
    const colorName = line(c?.name, LIMITS.colorName);
    if (!colorName) continue;
    if (colors.some((x) => x.name.toLowerCase() === colorName.toLowerCase())) { errors.colors = `A cor "${colorName}" aparece duas vezes.`; continue; }
    colors.push({ name: colorName, hex: typeof c.hex === "string" && HEX.test(c.hex) ? c.hex.toUpperCase() : "#F3F1EC" });
  }
  if (!colors.length) errors.colors ??= "Cadastre pelo menos uma cor.";

  const photos: Photo[] = [];
  for (const p of Array.isArray(raw.photos) ? raw.photos : []) {
    if (typeof p?.src !== "string" || !PHOTO_SRC.test(p.src) || photos.some((x) => x.src === p.src)) continue;
    const color = colors.find((c) => c.name === p.color)?.name;
    photos.push({ src: p.src, ...(color ? { color } : {}) });
  }
  if (!photos.length) errors.photos = "Envie pelo menos uma foto.";
  else if (photos.length > MAX_PRODUCT_PHOTOS) errors.photos = `No máximo ${MAX_PRODUCT_PHOTOS} fotos por produto.`;
  else {
    const crowded = colors.find((c) => photos.filter((p) => !p.color || p.color === c.name).length > MAX_PHOTOS);
    if (crowded) errors.photos = `A cor ${crowded.name} ficou com mais de ${MAX_PHOTOS} fotos (contando as de "todas as cores").`;
  }

  const modules: Module[] = [];
  for (const m of Array.isArray(raw.modules) ? raw.modules.slice(0, LIMITS.modules) : []) {
    const moduleName = line(m?.name, LIMITS.moduleName);
    const dims = [m?.h, m?.w, m?.d].map(parseNumber);
    const note = line(m?.note, LIMITS.moduleNote);
    if (!moduleName && dims.every((d) => d === null) && !note) continue;
    if (!moduleName) { errors.modules = "Dê nome a cada módulo."; continue; }
    const filled = dims.filter((d) => d !== null);
    if (filled.length && (filled.length < 3 || filled.some((d) => Number.isNaN(d) || (d as number) <= 0 || (d as number) > LIMITS.maxCm))) {
      errors.modules = `Em "${moduleName}", preencha altura, largura e profundidade em centímetros (ou deixe as três vazias).`;
      continue;
    }
    modules.push({ name: moduleName, ...(filled.length ? { size: dims as [number, number, number] } : {}), ...(note ? { note } : {}) });
  }

  const highlights = (typeof raw.highlights === "string" ? raw.highlights.split("\n") : [])
    .map((h) => line(h, LIMITS.highlight))
    .filter(Boolean)
    .slice(0, LIMITS.highlights);

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    product: {
      slug, name, tagline, category: category as Category,
      price: price === null ? null : Math.round(price * 100) / 100,
      width: width === null ? null : Math.round(width * 100) / 100,
      photos, colors, description, highlights, modules,
      ...(badge ? { badge } : {}),
    },
  };
}
