/**
 * Demonstração da Vitrine 18: Ateliê Pitanga, loja fictícia de bolsas e acessórios.
 * Até 18 produtos, cada um com até 3 opções por grupo (cor, tamanho). O pedido sai pronto para o WhatsApp.
 * Preços e produtos são ilustrativos. As edições do "modo dona" ficam só no navegador de quem testa.
 * Preços em centavos.
 */

export const STORE = {
  name: "Ateliê Pitanga",
  city: "Porto Alegre",
  tagline: "Bolsas e acessórios feitos à mão. Escolha a peça e a cor, e o pedido chega pronto no nosso WhatsApp.",
  path: "/templates/vitrine-pitanga",
};

export type Swatch = { name: string; hex: string };

export const COLORS = {
  caramelo: { name: "Caramelo", hex: "#b8743c" },
  pitanga: { name: "Pitanga", hex: "#d9442b" },
  preto: { name: "Preto", hex: "#26201d" },
  cru: { name: "Cru", hex: "#e8dcc4" },
  oliva: { name: "Oliva", hex: "#6f7446" },
  areia: { name: "Areia", hex: "#cdb48c" },
  dourado: { name: "Dourado", hex: "#d8a94a" },
  prata: { name: "Prata", hex: "#b9bcc2" },
  tartaruga: { name: "Tartaruga", hex: "#7a4a26" },
  natural: { name: "Natural", hex: "#d9bf86" },
} satisfies Record<string, Swatch>;

export type Kind =
  | "crossbody" | "tote" | "clutch" | "bucket" | "backpack" | "wallet" | "pouch" | "keychain"
  | "drop" | "hoop" | "necklace" | "bracelet" | "scarf" | "hat" | "glasses" | "belt" | "card" | "box";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  kind: Kind;
  colors: Swatch[];
  sizes?: string[];
  soldOut?: boolean;
};

const c = COLORS;

export const PRODUCTS: Product[] = [
  { id: "bolsa-pitanga", name: "Bolsa Pitanga", kind: "crossbody", price: 18990, colors: [c.caramelo, c.pitanga, c.preto], description: "Transversal de couro, alça regulável e bolso interno com zíper." },
  { id: "bolsa-mini-bau", name: "Bolsa Mini Baú", kind: "box", price: 16990, colors: [c.caramelo, c.pitanga, c.preto], description: "Estruturada, cabe celular, chave e batom. Alça de mão e alça longa." },
  { id: "tote-feira", name: "Tote Feira", kind: "tote", price: 12990, colors: [c.cru, c.oliva], description: "Lona grossa com fundo reforçado. Leva notebook de 14 polegadas." },
  { id: "saco-duna", name: "Bolsa Saco Duna", kind: "bucket", price: 21990, colors: [c.areia, c.caramelo], description: "Formato saco com cordão, couro macio e forro de algodão." },
  { id: "clutch-noite", name: "Clutch Noite", kind: "clutch", price: 14990, colors: [c.dourado, c.preto], description: "Fecho de imã e corrente removível para usar no ombro." },
  { id: "mochilinha-trilha", name: "Mochilinha Trilha", kind: "backpack", price: 23990, colors: [c.caramelo, c.oliva], description: "Pequena, com duas alças reguláveis e bolso frontal." },
  { id: "carteira-bolso", name: "Carteira Bolso", kind: "wallet", price: 7990, colors: [c.caramelo, c.pitanga, c.preto], description: "Seis cartões, porta-moedas e espaço para cédulas dobradas." },
  { id: "porta-cartao", name: "Porta-cartão", kind: "card", price: 4990, colors: [c.caramelo, c.pitanga], description: "Fino, para quatro cartões. Cabe no bolso da calça." },
  { id: "necessaire-viagem", name: "Necessaire Viagem", kind: "pouch", price: 6990, colors: [c.cru, c.pitanga], description: "Forro impermeável e zíper de metal. Boa para maquiagem." },
  { id: "chaveiro-pitanga", name: "Chaveiro Pitanga", kind: "keychain", price: 2990, colors: [c.pitanga], description: "Pitanga de couro costurada à mão, com argola de metal." },
  { id: "brinco-gota", name: "Brinco Gota", kind: "drop", price: 5990, colors: [c.dourado, c.prata], description: "Banhado, leve, com fecho de tarraxa. Vem na caixinha." },
  { id: "argola-fina", name: "Argola Fina", kind: "hoop", price: 4990, colors: [c.dourado, c.prata], description: "Argola de 3 cm, fecho de pressão. Dá para usar todo dia." },
  { id: "colar-semente", name: "Colar Semente", kind: "necklace", price: 8990, colors: [c.dourado], description: "Corrente de 45 cm com pingente de semente esculpida." },
  { id: "pulseira-trancada", name: "Pulseira Trançada", kind: "bracelet", price: 3990, colors: [c.caramelo, c.preto], sizes: ["P", "M", "G"], description: "Couro trançado à mão com fecho de botão." },
  { id: "lenco-feira", name: "Lenço Feira", kind: "scarf", price: 5990, colors: [c.pitanga, c.oliva, c.areia], description: "Viscose estampada, 70 por 70 cm. Cabelo, pescoço ou alça da bolsa." },
  { id: "chapeu-sol", name: "Chapéu Sol", kind: "hat", price: 11990, colors: [c.natural], sizes: ["P", "M", "G"], description: "Palha natural com fita de algodão. Aba de 8 cm." },
  { id: "oculos-mirante", name: "Óculos Mirante", kind: "glasses", price: 9990, colors: [c.tartaruga, c.preto], description: "Proteção UV400 e estojo de couro incluso." },
  { id: "cinto-couro", name: "Cinto Couro", kind: "belt", price: 10990, colors: [c.caramelo, c.preto], sizes: ["P", "M", "G"], description: "Couro de 3 cm de largura e fivela de latão." },
];

export function money(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** "16,90", "16.90", "R$ 16" → centavos. Inválido → null. */
export function parsePrice(text: string) {
  const clean = text.replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!clean) return null;
  const value = Math.round(Number(clean) * 100);
  return Number.isFinite(value) && value > 0 && value <= 99_999_99 ? value : null;
}

export function priceInput(cents: number) {
  return (cents / 100).toFixed(2).replace(".", ",");
}

/** A mensagem que chegaria no WhatsApp da loja. */
export function orderMessage(product: Product, color: Swatch, size?: string) {
  const details = [`cor ${color.name.toLowerCase()}`, size ? `tamanho ${size}` : ""].filter(Boolean).join(", ");
  return `Oi, quero a peça ${product.name}, ${details}. Vi na vitrine da ${STORE.name}.`;
}
