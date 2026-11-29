/**
 * Cadastro de produtos pelo lojista: regras do formulário, valendo no navegador e no servidor.
 * O servidor sempre revalida: o navegador só ajuda a mostrar o erro antes de enviar.
 */
import { CATEGORIES, type IconKey, type Product } from "./catalog-data";

export const ICON_KEYS = [
  "hammer", "wrench", "ruler", "drill", "zap", "plug", "cable", "lightbulb",
  "shower", "droplets", "paint", "brush", "spray", "brick", "shovel", "construction",
  "bolt", "lock", "key", "sprout", "scissors", "toolbox", "fan", "lamp", "container", "layers",
] as const satisfies readonly IconKey[];

export const LIMITS = { name: 90, brand: 40, unit: 20, badge: 24, summary: 240, specs: 12, specText: 60, image: 160, maxPrice: 99_999_99 } as const;

/** Produto como o painel vê: com situação (ativo aparece na loja) e ordem na lista. */
export type AdminProduct = Product & { active: boolean; position: number; updatedAt: number };

/** O que o formulário envia. Preços em texto ("12,90"), especificações uma por linha ("Peso: 23 g"). */
export type ProductInput = {
  slug: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  icon: string;
  unit: string;
  listPrice: string;
  cashPrice: string;
  cardPrice: string;
  badge: string;
  image: string;
  summary: string;
  specs: string;
  heavy: boolean;
};

const line = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** "1.234,56", "1234.56" ou "12" → centavos. Vazio → null. */
export function parseMoney(value: string): number | null | "erro" {
  const text = value.replace(/[R$\s]/g, "");
  if (!text) return null;
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return "erro";
  const cents = Math.round(Number(normalized) * 100);
  return cents > 0 && cents <= LIMITS.maxPrice ? cents : "erro";
}

export const moneyInput = (cents?: number) => (cents ? (cents / 100).toFixed(2).replace(".", ",") : "");

export function slugify(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/["']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export function toInput(product?: Product): ProductInput {
  return {
    slug: product?.slug ?? "",
    sku: product?.sku ?? "",
    name: product?.name ?? "",
    brand: product?.brand ?? "",
    category: product?.category ?? CATEGORIES[0].slug,
    icon: product?.icon ?? CATEGORIES[0].icon,
    unit: product?.unit ?? "unidade",
    listPrice: moneyInput(product?.listPrice),
    cashPrice: moneyInput(product?.cashPrice),
    cardPrice: moneyInput(product?.cardPrice),
    badge: product?.badge ?? "",
    image: product?.image ?? "",
    summary: product?.summary ?? "",
    specs: (product?.specs ?? []).map(([label, value]) => `${label}: ${value}`).join("\n"),
    heavy: Boolean(product?.heavy),
  };
}

export type FieldErrors = Partial<Record<keyof ProductInput, string>>;

/** Valida e monta o produto. `errors` vazio = pode salvar. */
export function fromInput(raw: Partial<ProductInput>): { product: Product | null; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = line(raw.name, LIMITS.name);
  const slug = line(raw.slug, 80) || slugify(name);
  const sku = line(raw.sku, 20).toUpperCase();
  const brand = line(raw.brand, LIMITS.brand);
  const category = line(raw.category, 40);
  const icon = line(raw.icon, 20);
  const unit = line(raw.unit, LIMITS.unit) || "unidade";
  const badge = line(raw.badge, LIMITS.badge);
  const image = line(raw.image, LIMITS.image);
  const summary = line(raw.summary, LIMITS.summary);

  if (name.length < 3) errors.name = "Informe o nome do produto.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errors.slug = "Use só letras minúsculas, números e hífen.";
  if (!/^[A-Z0-9][A-Z0-9-]{1,19}$/.test(sku)) errors.sku = "Código com letras, números e hífen (ex.: FM-1001).";
  if (!brand) errors.brand = "Informe a marca.";
  if (!CATEGORIES.some((item) => item.slug === category)) errors.category = "Escolha uma categoria.";
  if (!(ICON_KEYS as readonly string[]).includes(icon)) errors.icon = "Escolha um ícone.";
  if (summary.length < 10) errors.summary = "Escreva um resumo de pelo menos 10 letras.";
  if (image && !/^\/images\/[\w./-]+\.(webp|png|jpe?g)$/i.test(image)) errors.image = "Use o caminho de uma foto do site, como /images/ferragem/martelo.webp.";

  const cash = parseMoney(raw.cashPrice ?? "");
  const card = parseMoney(raw.cardPrice ?? "");
  const list = parseMoney(raw.listPrice ?? "");
  if (cash === null || cash === "erro") errors.cashPrice = "Preço à vista inválido.";
  if (card === null || card === "erro") errors.cardPrice = "Preço no cartão inválido.";
  if (list === "erro") errors.listPrice = "Preço \"de\" inválido.";
  if (typeof cash === "number" && typeof card === "number" && card < cash) errors.cardPrice = "O cartão não pode ser menor que o à vista.";
  if (typeof cash === "number" && typeof list === "number" && list <= cash) errors.listPrice = "O preço \"de\" precisa ser maior que o à vista.";

  const specs: [string, string][] = [];
  for (const row of (typeof raw.specs === "string" ? raw.specs : "").split("\n")) {
    if (!row.trim()) continue;
    const at = row.indexOf(":");
    const label = line(at > 0 ? row.slice(0, at) : "", LIMITS.specText);
    const value = line(at > 0 ? row.slice(at + 1) : "", LIMITS.specText);
    if (!label || !value) { errors.specs = "Cada linha precisa ser \"Nome: valor\"."; break; }
    specs.push([label, value]);
  }
  if (specs.length > LIMITS.specs) errors.specs = `No máximo ${LIMITS.specs} especificações.`;

  if (Object.keys(errors).length) return { product: null, errors };
  return {
    product: {
      slug, sku, name, brand, category, icon: icon as IconKey, unit,
      ...(typeof list === "number" ? { listPrice: list } : {}),
      cashPrice: cash as number,
      cardPrice: card as number,
      summary,
      specs,
      ...(badge ? { badge } : {}),
      ...(image ? { image } : {}),
      ...(raw.heavy ? { heavy: true } : {}),
    },
    errors,
  };
}
