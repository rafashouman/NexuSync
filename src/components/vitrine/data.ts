/**
 * Demonstração da Vitrine 18: Ateliê Pitanga, loja fictícia de bolsas e acessórios.
 * Até 18 produtos, cada um com até 3 opções por grupo (cor, tamanho) e uma página própria.
 * O pedido sai pronto para o WhatsApp. Preços e produtos são ilustrativos; as fotos são do Unsplash.
 * As edições do "modo dona" ficam só no navegador de quem testa. Preços em centavos.
 */

export const STORE = {
  name: "Ateliê Pitanga",
  city: "Porto Alegre",
  tagline: "Bolsas e acessórios feitos à mão. Escolha a peça e a cor, e o pedido chega pronto no nosso WhatsApp.",
  path: "/templates/vitrine-pitanga",
};

export function productPath(id: string) {
  return `${STORE.path}/${id}`;
}

/** Id de uma foto do Unsplash (images.unsplash.com/<id>). */
export type PhotoId = `photo-${string}`;

export type Swatch = { name: string; hex: string };

export const COLORS = {
  caramelo: { name: "Caramelo", hex: "#b8743c" },
  pitanga: { name: "Pitanga", hex: "#d9442b" },
  preto: { name: "Preto", hex: "#26201d" },
  cru: { name: "Cru", hex: "#e8dcc4" },
  oliva: { name: "Oliva", hex: "#6f7446" },
  areia: { name: "Areia", hex: "#cdb48c" },
  cafe: { name: "Café", hex: "#4a2c20" },
  vinho: { name: "Vinho", hex: "#7a2a3a" },
  dourado: { name: "Dourado", hex: "#d8a94a" },
  prata: { name: "Prata", hex: "#b9bcc2" },
  tartaruga: { name: "Tartaruga", hex: "#7a4a26" },
  natural: { name: "Natural", hex: "#d9bf86" },
} satisfies Record<string, Swatch>;

/** Categorias só ordenam o "Combina com": filtro por categoria é do Catálogo Completo, não da Vitrine 18. */
export const CATEGORIES = [
  { id: "bolsas", label: "Bolsas" },
  { id: "couro", label: "Pequenos de couro" },
  { id: "joias", label: "Joias" },
  { id: "acessorios", label: "Acessórios" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  /** A foto mostra a peça na primeira cor da lista. */
  photo: PhotoId;
  /** Foto da peça em uso, quando houver, e a cor que aparece nela. */
  look?: { photo: PhotoId; color: string };
  colors: Swatch[];
  sizes?: string[];
  details: [string, string][];
  soldOut?: boolean;
};

const c = COLORS;

export const PRODUCTS: Product[] = [
  {
    id: "bolsa-pitanga", name: "Bolsa Pitanga", category: "bolsas", price: 18990,
    photo: "photo-1657603738389-951c374b740c", look: { photo: "photo-1701704678718-a909b11b157e", color: "Caramelo" },
    colors: [c.caramelo, c.pitanga, c.preto],
    description: "Transversal de couro, alça regulável e bolso interno com zíper. A peça que deu nome ao ateliê.",
    details: [["Material", "Couro bovino e forro de algodão"], ["Medidas", "24 × 18 × 8 cm"], ["Alça", "Regulável, de 100 a 130 cm"]],
  },
  {
    id: "bolsa-mini-bau", name: "Bolsa Mini Baú", category: "bolsas", price: 16990,
    photo: "photo-1620786514669-06e2340fce71",
    colors: [c.preto, c.caramelo, c.pitanga],
    description: "Estruturada, cabe celular, chave e batom. Vem com alça de mão e alça longa.",
    details: [["Material", "Couro e ferragens niqueladas"], ["Medidas", "20 × 14 × 7 cm"], ["Fecho", "Zíper de metal"]],
  },
  {
    id: "tote-feira", name: "Tote Feira", category: "bolsas", price: 12990,
    photo: "photo-1574365569389-a10d488ca3fb", look: { photo: "photo-1663573690125-d326a87a2535", color: "Cru" },
    colors: [c.cru, c.oliva],
    description: "Lona grossa com fundo reforçado. Leva notebook de 14 polegadas e a feira do sábado.",
    details: [["Material", "Lona de algodão 100%"], ["Medidas", "38 × 40 × 10 cm"], ["Cuidados", "Lavar à mão, secar à sombra"]],
  },
  {
    id: "saco-duna", name: "Bolsa Saco Duna", category: "bolsas", price: 21990,
    photo: "photo-1613482184972-f9c1022d0928", look: { photo: "photo-1760624294469-550753ec203a", color: "Caramelo" },
    colors: [c.caramelo, c.areia],
    description: "Formato saco com cordão, couro macio e forro de algodão. Abre fácil, fecha num puxão.",
    details: [["Material", "Couro macio e forro de algodão"], ["Medidas", "26 × 30 × 14 cm"], ["Alça", "De ombro, 60 cm"]],
  },
  {
    id: "clutch-noite", name: "Clutch Noite", category: "bolsas", price: 14990,
    photo: "photo-1749294435694-ce3c586591e6",
    colors: [c.cafe, c.preto],
    description: "Fecho de imã e corrente removível para usar no ombro. Cabe o essencial de uma noite.",
    details: [["Material", "Couro liso"], ["Medidas", "26 × 16 × 3 cm"], ["Corrente", "Removível, 110 cm"]],
  },
  {
    id: "mochilinha-trilha", name: "Mochilinha Trilha", category: "bolsas", price: 23990,
    photo: "photo-1622560480654-d96214fdc887",
    colors: [c.vinho, c.caramelo, c.preto],
    description: "Pequena, com duas alças reguláveis e bolso frontal. Para o dia inteiro na rua.",
    details: [["Material", "Couro e forro de algodão"], ["Medidas", "28 × 32 × 12 cm"], ["Bolsos", "1 frontal e 2 internos"]],
  },
  {
    id: "carteira-bolso", name: "Carteira Bolso", category: "couro", price: 7990,
    photo: "photo-1628483211662-9bcc692c46dc",
    colors: [c.caramelo, c.pitanga, c.preto],
    description: "Seis cartões, porta-moedas e espaço para cédulas dobradas.",
    details: [["Material", "Couro vegetal"], ["Medidas", "11 × 9 cm, fechada"], ["Cartões", "6 divisões"]],
  },
  {
    id: "porta-cartao", name: "Porta-cartão", category: "couro", price: 4990,
    photo: "photo-1601592996763-f05c9c80a7f1",
    colors: [c.preto, c.caramelo],
    description: "Fino, para quatro cartões. Cabe no bolso da calça sem fazer volume.",
    details: [["Material", "Couro liso"], ["Medidas", "10 × 7 cm"], ["Cartões", "4 divisões"]],
  },
  {
    id: "necessaire-viagem", name: "Necessaire Viagem", category: "couro", price: 6990,
    photo: "photo-1613896640137-bb5b31496315",
    colors: [c.oliva, c.caramelo],
    description: "Lona encerada com detalhes de couro, forro impermeável e zíper de metal.",
    details: [["Material", "Lona encerada e couro"], ["Medidas", "24 × 14 × 9 cm"], ["Forro", "Impermeável"]],
  },
  {
    id: "chaveiro-alca", name: "Chaveiro Alça", category: "couro", price: 2990,
    photo: "photo-1703589535872-93c3b0f96ba3",
    colors: [c.preto, c.caramelo],
    description: "Alça de couro dobrada e costurada à mão, com argola de metal.",
    details: [["Material", "Couro e argola de aço"], ["Medidas", "9 × 2,5 cm"], ["Acabamento", "Costura à mão"]],
  },
  {
    id: "brinco-gota", name: "Brinco Gota", category: "joias", price: 5990,
    photo: "photo-1671644730555-916aa8d8157f",
    colors: [c.dourado, c.prata],
    description: "Banhado, leve, com fecho de tarraxa. Vem na caixinha do ateliê.",
    details: [["Material", "Latão banhado"], ["Tamanho", "1,8 cm"], ["Fecho", "Tarraxa"]],
  },
  {
    id: "argola-fina", name: "Argola Fina", category: "joias", price: 4990,
    photo: "photo-1708220040824-b273dd0a17cc",
    colors: [c.dourado, c.prata],
    description: "Argola torcida, fecho de pressão. Dá para usar todo dia.",
    details: [["Material", "Latão banhado"], ["Diâmetro", "2,5 cm"], ["Fecho", "Pressão"]],
  },
  {
    id: "colar-elo", name: "Colar Elo", category: "joias", price: 8990,
    photo: "photo-1783541507490-edb026e2a961",
    colors: [c.dourado],
    description: "Corrente de 45 cm com pingente oval vazado.",
    details: [["Material", "Latão banhado"], ["Comprimento", "45 cm"], ["Pingente", "2,5 cm"]],
  },
  {
    id: "pulseira-trancada", name: "Pulseira Trançada", category: "joias", price: 3990,
    photo: "photo-1666722548230-6a44a9f0d4fa",
    colors: [c.preto, c.caramelo], sizes: ["P", "M", "G"],
    description: "Couro trançado à mão com fecho de metal.",
    details: [["Material", "Couro trançado"], ["Tamanhos", "P 16 cm · M 18 cm · G 20 cm"], ["Fecho", "Metal"]],
  },
  {
    id: "lenco-feira", name: "Lenço Feira", category: "acessorios", price: 5990,
    photo: "photo-1517472292914-9570a594783b", look: { photo: "photo-1689193502879-362660fad4a8", color: "Pitanga" },
    colors: [c.pitanga, c.oliva, c.areia],
    description: "Viscose estampada, 70 por 70 cm. Cabelo, pescoço ou alça da bolsa.",
    details: [["Material", "Viscose"], ["Medidas", "70 × 70 cm"], ["Cuidados", "Lavar à mão"]],
  },
  {
    id: "chapeu-sol", name: "Chapéu Sol", category: "acessorios", price: 11990,
    photo: "photo-1583238619747-27950824e04d",
    colors: [c.natural], sizes: ["P", "M", "G"],
    description: "Palha natural com fita de algodão. Aba de 8 cm para o sol de verdade.",
    details: [["Material", "Palha natural"], ["Aba", "8 cm"], ["Tamanhos", "P 55 · M 57 · G 59 cm"]],
  },
  {
    id: "oculos-mirante", name: "Óculos Mirante", category: "acessorios", price: 9990,
    photo: "photo-1691414920085-5b2e3d2478a4",
    colors: [c.tartaruga, c.preto],
    description: "Proteção UV400 e estojo de couro incluso.",
    details: [["Lentes", "Proteção UV400"], ["Armação", "Acetato"], ["Inclui", "Estojo de couro"]],
  },
  {
    id: "cinto-couro", name: "Cinto Couro", category: "acessorios", price: 10990,
    photo: "photo-1666723043169-22e29545675c",
    colors: [c.caramelo, c.preto], sizes: ["P", "M", "G"],
    description: "Couro de 3 cm de largura e fivela de metal escovado.",
    details: [["Material", "Couro inteiro"], ["Largura", "3 cm"], ["Tamanhos", "P 85 · M 95 · G 105 cm"]],
  },
];

/** Fotos do ateliê e da abertura (Unsplash). */
export const SCENES = {
  hero: "photo-1760624294504-211e763ee0fb" as PhotoId,
  workshop: [
    { photo: "photo-1531188929123-0cfa61e6c770" as PhotoId, alt: "Mãos marcando o couro com ferramenta de ateliê" },
    { photo: "photo-1647502191516-68a4f8c74ed4" as PhotoId, alt: "Ferramentas de couro organizadas sobre a bancada" },
    { photo: "photo-1496180317060-d2026272f138" as PhotoId, alt: "Couro cortado, linha e régua na mesa de trabalho" },
  ],
};

export function getProduct(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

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

/** Peças para "Combina com": primeiro da mesma categoria, depois as seguintes da vitrine. */
export function relatedTo(product: Product, all: Product[], count = 3) {
  const i = all.findIndex((p) => p.id === product.id);
  const rest = [...all.slice(i + 1), ...all.slice(0, i)];
  const same = rest.filter((p) => p.category === product.category);
  const other = rest.filter((p) => p.category !== product.category);
  return [...same, ...other].slice(0, count);
}
