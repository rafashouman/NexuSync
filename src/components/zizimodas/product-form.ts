/**
 * Formulário de produto do painel: o que o navegador edita e a validação, usada nos dois lados
 * (o navegador mostra os erros na hora; o servidor repete tudo antes de gravar).
 */
import {
  ALL_SIZES, CATEGORIES, MAX_PHOTOS, MAX_PRODUCT_PHOTOS, RESERVED_SLUGS, STORE,
  type Category, type ColorOption, type Photo, type Product,
} from "./catalog";

export const LIMITS = {
  name: 80, description: 900, badge: 24, colors: 8, colorName: 30,
  details: 8, detailKey: 30, detailValue: 80, maxPrice: 99_999,
} as const;

/** O produto como o painel guarda: o da loja mais o estado da lista. */
export type AdminProduct = Product & { active: boolean; position: number; updatedAt: number };

/** Tudo em texto, como vem dos campos. */
export type ProductInput = {
  slug: string;
  name: string;
  category: string;
  price: string;
  badge: string;
  description: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  photos: { src: string; color: string }[];
  details: { key: string; value: string }[];
};

export type FieldErrors = Partial<Record<"slug" | "name" | "category" | "price" | "description" | "sizes" | "colors" | "photos" | "details", string>>;

const numText = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value).replace(".", ","));

export function toInput(product?: Product): ProductInput {
  return {
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    category: product?.category ?? "vestidos",
    price: numText(product?.price),
    badge: product?.badge ?? "",
    description: product?.description ?? "",
    sizes: product?.sizes ? [...product.sizes] : ["P", "M", "G"],
    colors: product?.colors.map((c) => ({ ...c })) ?? [{ name: "", hex: "#E8A3A8" }],
    photos: product?.photos.map((p) => ({ src: p.src, color: p.color ?? "" })) ?? [],
    details: product?.details.map(([key, value]) => ({ key, value })) ?? [{ key: "Tecido", value: "" }],
  };
}

/** "Vestido Midi Floral" → "vestido-midi-floral". */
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

/** "1.299,90" ou "189.9" → número. Vazio → null. Inválido → NaN. */
export function parseNumber(value: unknown): number | null {
  if (typeof value !== "string") return null;
  let text = value.replace(/[R$\s]/gi, "").trim();
  if (!text) return null;
  // Vírgula é decimal; ponto seguido de grupos de 3 dígitos é milhar ("1.299" = mil duzentos e noventa e nove).
  if (text.includes(",")) text = text.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, "");
  const number = Number(text);
  return Number.isFinite(number) ? number : NaN;
}

const PHOTO_SRC = new RegExp(`^(/images/zizimodas/[^?#<>"]+\\.(?:jpe?g|png|webp|svg)|${STORE.path}/fotos/[a-f0-9]{24})$`, "i");
const HEX = /^#[0-9a-f]{6}$/i;

/** Valida e monta o produto. Sem erros, `product` vem preenchido. */
export function fromInput(raw: ProductInput): { product?: Product; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = line(raw.name, LIMITS.name);
  const slug = line(raw.slug, 60) || slugify(name);
  const description = typeof raw.description === "string" ? raw.description.trim().slice(0, LIMITS.description) : "";
  const badge = line(raw.badge, LIMITS.badge);
  const category = CATEGORIES.find((c) => c.slug === raw.category)?.slug as Category | undefined;
  const price = parseNumber(raw.price);

  if (name.length < 3) errors.name = "Escreva o nome da peça.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || RESERVED_SLUGS.includes(slug)) errors.slug = "Use só letras minúsculas, números e hífen.";
  if (description.length < 10) errors.description = "Descreva a peça em uma ou duas frases.";
  if (!category) errors.category = "Escolha a categoria.";
  if (price !== null && (Number.isNaN(price) || price <= 0 || price > LIMITS.maxPrice)) errors.price = "Escreva o preço em reais, como 189,90. Deixe vazio para \"sob consulta\".";

  // Na ordem da grade (PP, P, M…), não na ordem em que foram marcados.
  const picked = Array.isArray(raw.sizes) ? raw.sizes : [];
  const sizes = ALL_SIZES.filter((s) => picked.includes(s));
  if (!sizes.length) errors.sizes = "Marque pelo menos um tamanho.";

  const colors: ColorOption[] = [];
  for (const c of Array.isArray(raw.colors) ? raw.colors.slice(0, LIMITS.colors) : []) {
    const colorName = line(c?.name, LIMITS.colorName);
    if (!colorName) continue;
    if (colors.some((x) => x.name.toLowerCase() === colorName.toLowerCase())) { errors.colors = `A cor "${colorName}" aparece duas vezes.`; continue; }
    colors.push({ name: colorName, hex: typeof c.hex === "string" && HEX.test(c.hex) ? c.hex.toUpperCase() : "#E8A3A8" });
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

  const details: [string, string][] = [];
  for (const d of Array.isArray(raw.details) ? raw.details.slice(0, LIMITS.details) : []) {
    const key = line(d?.key, LIMITS.detailKey);
    const value = line(d?.value, LIMITS.detailValue);
    // Linha sem valor (como o "Tecido" que já vem no formulário) é ignorada.
    if (!value) continue;
    if (!key) { errors.details = "Dê nome a cada linha da ficha (ex.: Tecido · Viscose), ou apague a linha."; continue; }
    details.push([key, value]);
  }

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    product: {
      slug, name, category: category as Category,
      price: price === null ? null : Math.round(price * 100) / 100,
      photos, colors, sizes, description, details,
      ...(badge ? { badge } : {}),
    },
  };
}
