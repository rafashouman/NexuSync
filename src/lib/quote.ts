import { marketingPlans } from "@/data/marketingPlans";

export const HOME_QUOTE_INTERESTS = [
  { id: "catalogo-online", label: "Catálogo online" },
  { id: "cardapio-online", label: "Cardápio online" },
  { id: "loja-virtual", label: "Loja virtual" },
  { id: "crescimento", label: "Design e divulgação para minha vitrine" },
  { id: "landing-page", label: "Landing page" },
  { id: "hotsite", label: "Hotsite" },
  { id: "institucional", label: "Site institucional" },
  { id: "aplicacao-web", label: "Aplicação web" },
  { id: "midias-digitais", label: "Pacote de mídias digitais" },
  { id: "automacoes", label: "Sistemas web ou automações" },
  { id: "design", label: "Identidade visual ou design" },
  { id: "nao-sei", label: "Preciso de orientação" },
] as const;

/** The current offer shown to new visitors. Legacy IDs remain accepted for existing campaigns and leads. */
export const PUBLIC_QUOTE_INTERESTS = HOME_QUOTE_INTERESTS.filter(({ id }) =>
  (["catalogo-online", "cardapio-online", "loja-virtual", "crescimento", "nao-sei"] as readonly string[]).includes(id)
);

export const QUOTE_INTERESTS = [
  ...marketingPlans.map((p) => ({ id: p.id, label: p.name })),
  { id: "seo", label: "SEO e presença no Google" },
  { id: "trafego-pago", label: "Tráfego pago" },
  { id: "redes-sociais", label: "Redes sociais" },
  { id: "leads", label: "Captação de leads" },
  { id: "site", label: "Site ou landing page" },
  ...HOME_QUOTE_INTERESTS,
  { id: "aplicacao", label: "Aplicação / Mini app" },
] as const;

export const QUOTE_GOALS = [
  { id: "marca", label: "Fortalecer a marca" },
  { id: "contatos", label: "Receber contatos e pedidos" },
  { id: "leads", label: "Organizar leads" },
  { id: "automatizar", label: "Automatizar processos" },
  { id: "site", label: "Colocar meu comércio online" },
  { id: "projeto", label: "Definir a solução" },
] as const;

export const QUOTE_BUDGETS = [
  "Até R$ 300",
  "R$ 300 a R$ 600",
  "R$ 600 a R$ 900",
  "Prefiro solicitar uma proposta",
] as const;

export const QUOTE_STATUSES = [
  "novo",
  "contatado",
  "proposta",
  "fechado",
  "perdido",
] as const;

export const INTEREST_EVENT = "nexusync:interest";

export const QUOTE_SECTIONS = [
  "header",
  "hero",
  "sites",
  "apps",
  "media",
  "form",
  "floating",
  "other",
] as const;

export type QuoteSection = (typeof QUOTE_SECTIONS)[number];

export function isQuoteSection(value: unknown): value is QuoteSection {
  return typeof value === "string" &&
    (QUOTE_SECTIONS as readonly string[]).includes(value);
}

// Pré-seleciona o interesse no formulário de orçamento e leva o visitante até ele.
export function selectInterest(id: string | null, source: QuoteSection = "form") {
  window.dispatchEvent(new CustomEvent(INTEREST_EVENT, { detail: { id, source } }));
  document.getElementById("orcamento")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}
