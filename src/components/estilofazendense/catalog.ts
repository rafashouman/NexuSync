/**
 * Catálogo da Estilo Fazendense (móveis pronta entrega em Fazenda Rio Grande, PR).
 * A loja cadastra os produtos no painel (MongoDB, `estilo_produtos`). Esta lista é a carga inicial e o plano B
 * quando o banco não responde. Preços, medidas, cores e itens saem das artes que a própria loja publica
 * (fotos em /public/images/estilofazendense) e da ficha do "Conjunto Novo". Sem preço informado: "sob consulta".
 */
export type Category = "cozinhas" | "armarios";

export const CATEGORIES: Category[] = ["cozinhas", "armarios"];

export const CATEGORY_LABELS: Record<Category, string> = {
  cozinhas: "Cozinhas completas",
  armarios: "Armários e balcões",
};

export interface ColorOption {
  name: string;
  hex: string;
}

/** Foto do produto. Com `color`, aparece só quando essa cor está escolhida; sem, aparece em todas. */
export interface Photo {
  src: string;
  color?: string;
}

/** Um módulo do conjunto, com as medidas em centímetros (altura × largura × profundidade). */
export interface Module {
  name: string;
  size?: [number, number, number];
  note?: string;
}

export interface Product {
  slug: string;
  name: string;
  /** Linha curta que aparece no card. */
  tagline: string;
  category: Category;
  /** `null`: a loja ainda não informou; o pedido segue com o preço a confirmar. */
  price: number | null;
  /** Largura total em metros, quando a loja informa. É a medida que o filtro "cabe na parede" usa. */
  width: number | null;
  photos: Photo[];
  colors: ColorOption[];
  badge?: string;
  description: string;
  highlights: string[];
  modules: Module[];
}

export const STORE = {
  name: "Estilo Fazendense",
  tagline: "Móveis e decoração",
  path: "/lojas/estilofazendense",
  city: "Fazenda Rio Grande",
  area: "Fazenda Rio Grande e região metropolitana de Curitiba",
  instagram: "https://www.instagram.com/estilofazendense",
  whatsapp: "5541984821962",
  /** Dias que um pedido fica guardado no painel antes de ser apagado sozinho (dados pessoais do cliente). */
  retentionDays: 180,
};

export const painelPath = `${STORE.path}/painel`;
export const photoPath = (id: string) => `${STORE.path}/fotos/${id}`;
/** Segmentos que não podem virar link de produto. */
export const RESERVED_SLUGS = ["painel", "fotos"];

/** Fotos que aparecem por cor escolhida. */
export const MAX_PHOTOS = 5;
/** Fotos guardadas por produto, somando todas as cores. */
export const MAX_PRODUCT_PHOTOS = 15;
export const MAX_QTY = 5;
/** Limites dos campos do cliente no carrinho. */
export const TEXT_MAX = 120;
export const PHONE_MAX = 20;

export const storeWhatsApp = (message: string) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`;

const IMG = "/images/estilofazendense";
const ad = (n: number, color?: string): Photo => ({ src: `${IMG}/Conjunto ${n}.jpeg`, ...(color ? { color } : {}) });
/** Foto limpa do produto, sem texto de anúncio (de /limpas, convertida para WebP quadrado). As artes ficam só onde ainda não há foto limpa. */
const limpa = (name: string): Photo => ({ src: `${IMG}/produtos/${name}.webp` });

const BRANCO = { name: "Branco", hex: "#F3F1EC" };
const FREIJO = { name: "Freijó", hex: "#A8714A" };
const GRAFITE = { name: "Grafite", hex: "#3A3D42" };
const GRAFITE_BRANCO = { name: "Grafite com branco", hex: "#3A3D42" };
const OLMO = { name: "Olmo", hex: "#D6D0C6" };

/** Um produto por arte da loja (Conjunto 1 a 15). Algumas artes mostram o mesmo móvel em outro ambiente; a loja oculta no painel o que quiser juntar. */
export const PRODUCTS: Product[] = [
  {
    slug: "cozinha-2-79-torre-quente",
    name: "Cozinha 2,79 m freijó com torre quente",
    tagline: "Pia de marmorite preta, aéreo e balcão de cooktop",
    category: "cozinhas",
    price: 1541,
    width: 2.79,
    photos: [limpa("cozinha-2-79-freijo"), limpa("cozinha-3-19-freijo")],
    colors: [FREIJO],
    badge: "Chegou na loja",
    description:
      "Cozinha completa em quatro módulos com frentes em freijó: torre quente para forno e micro-ondas, armário aéreo, caixa de pia de 1,20 m com cuba de marmorite preta e balcão para cooktop. A segunda foto é o mesmo freijó montado na loja.",
    highlights: ["Pronta entrega", "Cuba de marmorite preta", "Torre quente com 2 repartições", "Entrega grátis em Fazenda Rio Grande"],
    modules: [
      { name: "Torre quente", size: [198, 79, 52], note: "2 repartições, para forno e micro-ondas" },
      { name: "Armário aéreo", size: [60, 120, 29.5] },
      { name: "Caixa de pia", size: [85, 120, 54], note: "Com cuba de marmorite" },
      { name: "Balcão para cooktop", size: [85, 80, 52.5] },
    ],
  },
  {
    slug: "conjunto-top-2-79-branco",
    name: "Conjunto Top 2,79 m branco",
    tagline: "Torre quente, aéreo, pia de 1,20 m e balcão de cooktop",
    category: "cozinhas",
    price: 1541,
    width: 2.79,
    photos: [limpa("conjunto-top-branco"), limpa("conjunto-top-branco-loja")],
    colors: [BRANCO],
    badge: "Completo",
    description:
      "Conjunto de quatro módulos todo branco: torre quente com duas repartições, armário aéreo de três portas, caixa de pia de 1,20 m com cuba de marmorite e balcão para cooktop. A loja tem outras cores; pergunte no WhatsApp.",
    highlights: ["Pronta entrega", "Caixa de pia de 1,20 m", "Torre quente com 2 repartições", "Entrega rápida"],
    modules: [
      { name: "Torre quente", size: [198, 79, 52], note: "2 repartições, para forno e micro-ondas" },
      { name: "Armário aéreo", size: [60, 120, 29.5] },
      { name: "Caixa de pia", size: [85, 120, 54], note: "Com cuba de marmorite" },
      { name: "Balcão para cooktop", size: [85, 80, 52.5] },
    ],
  },
  {
    slug: "conjunto-2-79-branco-torre-quente",
    name: "Conjunto 2,79 m branco com torre quente",
    tagline: "Aéreo de cinco portas, gaveteiro e balcão de cooktop",
    category: "cozinhas",
    price: 1772,
    width: 2.79,
    photos: [limpa("conjunto-2-79-branco")],
    colors: [BRANCO],
    description:
      "Conjunto de 2,79 m todo branco com tampo preto: armário aéreo de cinco portas, balcão com três gavetas, balcão para cooktop e torre quente com nichos para forno e micro-ondas.",
    highlights: ["Pronta entrega", "Torre quente", "Balcão para cooktop", "3 gavetas"],
    modules: [],
  },
  {
    slug: "cozinha-completa-3-19",
    name: "Cozinha completa 3,19 m branca",
    tagline: "Cuba de marmorite, torre quente e balcão de cooktop",
    category: "cozinhas",
    price: 1999,
    width: 3.19,
    photos: [limpa("cozinha-3-19-branca")],
    colors: [BRANCO],
    badge: "Mais espaço",
    description:
      "A cozinha mais comprida da loja: 3,19 m de armários brancos, com cuba de marmorite, torre quente para forno e micro-ondas e balcão para cooktop. Muito espaço para guardar louça e mantimentos.",
    highlights: ["Pronta entrega", "Cuba de marmorite", "Torre quente", "Balcão para cooktop"],
    modules: [],
  },
  {
    slug: "cozinha-3-19-freijo",
    name: "Cozinha 3,19 m freijó",
    tagline: "Madeira clara em toda a frente",
    category: "cozinhas",
    price: 2153,
    width: 3.19,
    photos: [limpa("cozinha-3-19-freijo")],
    colors: [FREIJO],
    description:
      "Cozinha de 3,19 m com todas as portas em freijó, o tom de madeira que aquece o ambiente. Armários aéreos em toda a extensão e torre com nichos.",
    highlights: ["Pronta entrega", "3,19 m de comprimento", "Frentes em freijó"],
    modules: [],
  },
  {
    slug: "conjunto-cuba-e-cooktop-4-bocas",
    name: "Conjunto com cuba e cooktop 4 bocas",
    tagline: "Já vem com o fogão cooktop, acendimento automático",
    category: "cozinhas",
    price: 1999,
    width: null,
    photos: [limpa("conjunto-cooktop-4-bocas")],
    colors: [GRAFITE],
    badge: "Com fogão",
    description:
      "Conjunto com cuba de marmorite, armário aéreo, torre e fogão cooktop de 4 bocas com acendimento automático. É só instalar e começar a cozinhar.",
    highlights: ["Pronta entrega", "Cooktop 4 bocas incluso", "Acendimento automático", "Cuba de marmorite"],
    modules: [],
  },
  {
    slug: "cozinha-2-40-grafite",
    name: "Cozinha 2,40 m grafite",
    tagline: "Para cozinha menor, sem abrir mão de espaço",
    category: "cozinhas",
    price: 1640,
    width: 2.4,
    photos: [limpa("cozinha-2-40-grafite")],
    colors: [GRAFITE_BRANCO],
    description:
      "Conjunto de 2,40 m com portas grafite e caixa branca: armários aéreos, balcões com gavetas e torre com nichos. Boa escolha para quem tem parede mais curta.",
    highlights: ["Pronta entrega", "2,40 m de largura", "Design moderno"],
    modules: [],
  },
  {
    slug: "conjunto-3-19-grafite",
    name: "Conjunto 3,19 m grafite",
    tagline: "Aéreos na parede toda e torre branca com nichos",
    category: "cozinhas",
    price: 1999,
    width: 3.19,
    photos: [limpa("conjunto-3-19-grafite")],
    colors: [GRAFITE_BRANCO],
    badge: "Muito espaço",
    description:
      "Conjunto de 3,19 m com portas grafite e torre branca: seis portas de armário aéreo, balcões com gaveteiro de três gavetas e tampo preto. Espaço de sobra para louça, panelas e mantimentos.",
    highlights: ["Pronta entrega", "3,19 m de comprimento", "Gaveteiro com 3 gavetas"],
    modules: [],
  },
  {
    slug: "cozinha-3-19-grafite-e-branco",
    name: "Cozinha 3,19 m grafite e branco",
    tagline: "Armários altos, gaveteiro e torre para micro-ondas",
    category: "cozinhas",
    price: 1999,
    width: 3.19,
    photos: [limpa("cozinha-3-19-grafite-e-branco")],
    colors: [GRAFITE_BRANCO],
    description:
      "Conjunto de 3,19 m com portas grafite, caixa e torre brancas e tampo preto. Armários de duas e quatro portas, gaveteiro de três gavetas e torre com nichos para forno e micro-ondas.",
    highlights: ["Pronta entrega", "3,19 m de comprimento", "Torre com nichos"],
    modules: [],
  },
  {
    slug: "cozinha-3-19-branca",
    name: "Cozinha 3,19 m branca com cuba",
    tagline: "Aéreo de cinco portas, torre quente e gaveteiro",
    category: "cozinhas",
    price: 1999,
    width: 3.19,
    photos: [limpa("cozinha-3-19-branca")],
    colors: [BRANCO],
    badge: "Oferta",
    description:
      "Cozinha branca de 3,19 m com cuba de marmorite, torre quente, balcão para cooktop e armário aéreo de cinco portas. Clara, fácil de combinar e com muito lugar para guardar.",
    highlights: ["Pronta entrega", "Cuba de marmorite", "Torre quente", "Balcão para cooktop"],
    modules: [],
  },
  {
    slug: "conjunto-preto-e-branco",
    name: "Conjunto de cozinha preto e branco",
    tagline: "Portas pretas, caixa branca",
    category: "cozinhas",
    price: 1541,
    width: null,
    photos: [limpa("conjunto-preto-e-branco")],
    colors: [{ name: "Preto com branco", hex: "#26272B" }],
    description:
      "Conjunto completo com torre, armário aéreo e balcões com gavetas, portas pretas e caixa branca.",
    highlights: ["Pronta entrega", "Conjunto completo", "Gaveteiro com 3 gavetas"],
    modules: [],
  },
  {
    slug: "conjunto-completo-cinza",
    name: "Conjunto completo cinza",
    tagline: "Portas cinza, torre branca e gaveteiro",
    category: "cozinhas",
    price: 1541,
    width: null,
    photos: [limpa("conjunto-completo-cinza")],
    colors: [{ name: "Cinza com branco", hex: "#5B6068" }],
    description:
      "Conjunto completo com portas cinza e caixa branca: torre com nichos, armário aéreo de três portas, dois balcões e gaveteiro de três gavetas, com tampo preto.",
    highlights: ["Pronta entrega", "Conjunto completo", "Tampo preto"],
    modules: [],
  },
  {
    slug: "conjunto-tampo-reto-3-gavetas",
    name: "Conjunto tampo reto com 3 gavetas",
    tagline: "Torre para forno e micro-ondas, três cores",
    category: "cozinhas",
    price: null,
    width: null,
    photos: [limpa("tampo-reto-preto"), limpa("tampo-reto-preto-2")],
    colors: [BRANCO, { name: "Freijó com off white", hex: "#A8714A" }, GRAFITE],
    description:
      "Conjunto de tampo reto com torre para forno e micro-ondas e três gavetas espaçosas com corrediças. Vem em branco, freijó com off white ou grafite; a loja confirma preço e disponibilidade de cada cor.",
    highlights: ["Torre para forno e micro-ondas", "3 gavetas com corrediças", "Três cores"],
    modules: [],
  },
  {
    slug: "conjunto-olmo-4-pecas-2-79",
    name: "Conjunto olmo 4 peças 2,79 m",
    tagline: "Aéreo de três portas, torre com nichos e gaveteiro",
    category: "cozinhas",
    price: 1695,
    width: 2.79,
    photos: [limpa("conjunto-olmo-4-pecas"), limpa("conjunto-olmo-4-pecas-aberto"), limpa("conjunto-olmo-4-pecas-loja")],
    colors: [OLMO],
    badge: "Chegou na loja",
    description:
      "Conjunto de quatro peças com 2,79 m e frentes em olmo, a madeira clara que deixa a cozinha leve: armário aéreo de três portas, torre com nichos e balcões com gaveteiro de três gavetas, tudo com tampo preto. A última foto é o conjunto montado na loja.",
    highlights: ["Pronta entrega", "2,79 m de comprimento", "Gaveteiro com 3 gavetas", "Tampo preto"],
    modules: [],
  },
  {
    slug: "conjunto-5-pecas-2-79-freijo",
    name: "Conjunto 5 peças 2,79 m freijó",
    tagline: "Torre para micro-ondas, dois aéreos e gaveteiro",
    category: "cozinhas",
    price: 1772,
    width: 2.79,
    photos: [limpa("conjunto-5-pecas-freijo"), limpa("conjunto-5-pecas-freijo-aberto"), limpa("conjunto-5-pecas-freijo-loja")],
    colors: [FREIJO],
    description:
      "Conjunto de cinco peças com 2,79 m, portas em freijó e caixa branca: dois armários aéreos, torre com nicho para o micro-ondas e balcões com gaveteiro de três gavetas e tampo preto. Funcional, organizado e bonito. A última foto é o conjunto montado na loja.",
    highlights: ["Pronta entrega", "5 peças", "Nicho para micro-ondas", "Gaveteiro com 3 gavetas"],
    modules: [],
  },
  {
    slug: "cozinha-olmo-2-m-com-cuba",
    name: "Cozinha olmo 2 m com cuba",
    tagline: "Suporte para micro-ondas no aéreo e gaveteiro",
    category: "cozinhas",
    price: 1350,
    width: 2,
    photos: [limpa("cozinha-olmo-2-cuba")],
    colors: [OLMO],
    badge: "Cabe em 2 m",
    description:
      "Cozinha de 2 m com frentes em olmo: armário aéreo de três portas com nicho aberto para o micro-ondas, balcão com cuba, gaveteiro de três gavetas e tampo preto. Ideal para quem tem parede curta e quer a cozinha completa.",
    highlights: ["Pronta entrega", "Com cuba", "Suporte para micro-ondas", "Gaveteiro com 3 gavetas"],
    modules: [],
  },
  {
    slug: "balcao-de-mantimentos-1-20-olmo",
    name: "Balcão de mantimentos 1,20 m olmo",
    tagline: "1,20 m × 50 cm, três portas e tampo preto",
    category: "armarios",
    price: 399,
    width: 1.2,
    photos: [
      limpa("balcao-mantimentos-1-20-olmo"),
      limpa("balcao-mantimentos-1-20-olmo-aberto"),
      limpa("balcao-mantimentos-1-20-olmo-detalhe"),
    ],
    colors: [OLMO],
    badge: "Oferta",
    description:
      "Balcão de 1,20 m por 50 cm com três portas em olmo, caixa branca e tampo preto. Por dentro, prateleiras para mantimentos, panelas e louça, e por cima uma bancada a mais para trabalhar.",
    highlights: ["Pronta entrega", "3 portas", "Prateleiras internas", "Tampo preto"],
    modules: [{ name: "Balcão", note: "1,20 m de largura × 50 cm" }],
  },
  {
    slug: "balcao-de-mantimentos-1-60",
    name: "Balcão de mantimentos 1,60 m",
    tagline: "1,60 m × 56 cm, tampo preto",
    category: "armarios",
    price: 499,
    width: 1.6,
    photos: [ad(10)],
    colors: [BRANCO],
    badge: "Oferta",
    description:
      "Balcão de 1,60 m por 56 cm com quatro portas e tampo preto. Mais lugar para mantimentos e panelas, e uma bancada a mais para trabalhar.",
    highlights: ["Entrega grátis em Fazenda Rio Grande", "4 portas", "Tampo preto"],
    modules: [{ name: "Balcão", note: "1,60 m de largura × 56 cm" }],
  },
  {
    slug: "armario-multiuso",
    name: "Armário multiuso",
    tagline: "Duas portas, para cozinha, lavanderia ou quarto",
    category: "armarios",
    price: 320,
    width: null,
    photos: [ad(9)],
    colors: [FREIJO, BRANCO],
    description:
      "Armário alto de duas portas, prático para a cozinha, a lavanderia ou a área de serviço. Bom aproveitamento de espaço em pouco chão.",
    highlights: ["Resistente e durável", "Ótimo aproveitamento de espaço", "Freijó ou branco"],
    modules: [],
  },
];

export const productPath = (slug: string) => `${STORE.path}/${slug}`;

export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: value % 1 ? 2 : 0 });

export const priceLabel = (price: number | null) => (price === null ? "Preço sob consulta" : money(price));

/** Metros com vírgula: 2.79 → "2,79 m". */
export const meters = (value: number) => `${value.toFixed(2).replace(".", ",")} m`;

/** Centímetros com vírgula só quando precisa: 29.5 → "29,5". */
export const cm = (value: number) => String(value).replace(".", ",");

/** As fotos da cor escolhida mais as que valem para todas, no máximo 5. */
export function photosFor(product: Product, colorName?: string) {
  return product.photos
    .filter((p) => !p.color || p.color === colorName)
    .slice(0, MAX_PHOTOS)
    .map((p) => p.src);
}

/** Foto de capa: a primeira da primeira cor. */
export const coverOf = (product: Product) => photosFor(product, product.colors[0]?.name)[0] ?? product.photos[0]?.src;

/** Até três sugestões: primeiro da outra categoria, depois o resto. */
export function relatedTo(product: Product, catalog: readonly Product[]) {
  const others = catalog.filter((p) => p.slug !== product.slug);
  return [...others.filter((p) => p.category !== product.category), ...others.filter((p) => p.category === product.category)].slice(0, 3);
}
