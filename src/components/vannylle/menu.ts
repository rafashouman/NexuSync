/**
 * Doces Vannylle, Menu de Natal 2026. Produtos, preços, porções e regras copiados do cardápio em PDF da própria loja.
 * Fotos e ilustrações em /public/images/cardapio-vannylle (tiradas do PDF). Doce sem foto usa uma ilustração do PDF.
 */
import { WA_NUMBER } from "@/lib/site-config";

const IMG = "/images/cardapio-vannylle";
export const img = (name: string) => `${IMG}/${name}.webp`;

export const STORE = {
  name: "Doces Vannylle",
  short: "Vannylle",
  collection: "Coleção de Natal 2026",
  path: "/lojas/cardapio-vannylle",
  city: "Sapucaia",
  /** WhatsApp da loja com DDI e DDD. Vazio: o pedido de teste vai para a NexuSync. */
  whatsapp: "5551999375271",
  /** Número que está no cardápio impresso da loja. */
  phoneLabel: "(51) 99937-5271",
  /** Último dia para encomendar (fim do dia, horário de Brasília). */
  deadline: "2026-12-21T23:59:59-03:00",
  deadlineLabel: "21/12",
};

export const IS_DEMO = !STORE.whatsapp;
const ORDER_NUMBER = STORE.whatsapp || WA_NUMBER;

export type SizeId = "P" | "G" | "U";
export type Size = { id: SizeId; label: string; serves: string; price: number };
/** Para quantas pessoas a ceia é: liga o filtro do cardápio ao tamanho que já vem marcado. */
export type Party = "ate4" | "6a10" | "10mais" | "presente";

export type Product = {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  sizes: Size[];
  /** Foto do próprio doce. Sem foto, o card usa a ilustração `art`. */
  photo?: string;
  art?: string;
  /** Linha a mais da ficha, como o peso. */
  extra?: string;
  fits: Party[];
};

export type CategoryId = "chocotones" | "travessas" | "tacas" | "tortas";
export type Category = {
  id: CategoryId;
  title: string;
  script: string;
  intro: string;
  /** Fotos do grupo (quando a foto não é de um sabor só). */
  gallery?: { src: string; alt: string }[];
  care: string[];
  layout: "rows" | "cards";
  art: string;
};

const FRIDGE = ["Conservação: na geladeira.", "Validade: até 5 dias após a fabricação.", "Com frutas: 3 dias na geladeira."];

export const CATEGORIES: Category[] = [
  {
    id: "chocotones",
    title: "Chocotone Trufado",
    script: "Chocotones",
    intro: "Chocotone recheado e finalizado com chocolate, na caixinha de Natal. Vai bem na ceia e melhor ainda de presente.",
    gallery: [
      { src: img("chocotone-caixa"), alt: "Chocotone com cobertura de chocolate ao lado de duas caixas de presente rosa com tema de Natal" },
      { src: img("chocotone-fatia"), alt: "Chocotone trufado cortado, mostrando o recheio cremoso, com fios de chocolate branco por cima" },
    ],
    care: ["Validade: até 6 dias após a fabricação.", "Manter refrigerado."],
    layout: "rows",
    art: img("panetone"),
  },
  {
    id: "travessas",
    title: "Travessas",
    script: "Travessas",
    intro: "Camadas de brigadeiro, mousse três leites e bolinho de baunilha. A pequena tem 1 litro e serve 4; a grande tem 2 litros e serve a mesa toda.",
    gallery: [{ src: img("travessas-tamanhos"), alt: "Duas travessas de Delícia de Morango, a pequena de 1000 ml em cima da grande de 2000 ml" }],
    care: FRIDGE,
    layout: "cards",
    art: img("presentes"),
  },
  {
    id: "tacas",
    title: "Taças",
    script: "Taças",
    intro: "Taça de vidro com 1,250 litro de camadas: serve de 6 a 10 pessoas e já chega pronta para ir ao centro da mesa.",
    gallery: [{ src: img("taca"), alt: "Taça de vidro com tampa cheia de camadas de creme, brownie e morangos, ao lado de uma árvore de Natal" }],
    care: FRIDGE,
    layout: "rows",
    art: img("bola-rosa"),
  },
  {
    id: "tortas",
    title: "Tortas e Pudim",
    script: "Tortas",
    intro: "Clássicos de festa em tamanho grande, para fechar a ceia com uma fatia generosa.",
    care: ["Conservação: na geladeira.", "Validade: até 5 dias após a fabricação."],
    layout: "cards",
    art: img("biscoito"),
  },
];

const PG = (p: number, g: number, gServes = "10 a 12 porções"): Size[] => [
  { id: "P", label: "Pequena", serves: "4 porções", price: p },
  { id: "G", label: "Grande", serves: gServes, price: g },
];
const ONE = (price: number, serves: string): Size[] => [{ id: "U", label: "Tamanho único", serves, price }];
const CHOCO_WEIGHT = "Peso aprox. 1 kg, recheado.";

export const PRODUCTS: Product[] = [
  {
    id: "chocotone-ninho-nutella",
    category: "chocotones",
    name: "Ninho com Nutella",
    description: "Recheado com brigadeiro de Ninho e Nutella. Finalizado com chocolate preto e branco.",
    sizes: ONE(125, "aprox. 1 kg"),
    extra: CHOCO_WEIGHT,
    fits: ["presente"],
  },
  {
    id: "chocotone-maracuja",
    category: "chocotones",
    name: "Maracujá",
    description: "Recheado com brigadeiro de maracujá e Ninho com geleia de maracujá. Finalizado com chocolate preto.",
    sizes: ONE(115, "aprox. 1 kg"),
    extra: CHOCO_WEIGHT,
    fits: ["presente"],
  },
  {
    id: "chocotone-dois-amores",
    category: "chocotones",
    name: "Dois Amores",
    description: "Recheado com brigadeiro de Ninho e brigadeiro meio amargo. Finalizado com chocolate branco e preto.",
    sizes: ONE(110, "aprox. 1 kg"),
    extra: CHOCO_WEIGHT,
    fits: ["presente"],
  },
  {
    id: "travessa-delicia-de-morango",
    category: "travessas",
    name: "Delícia de Morango",
    description: "Camadas de brigadeiro de Ninho, mousse três leites, morangos e bolinho de baunilha.",
    sizes: PG(70, 140),
    photo: img("travessa-morango"),
    fits: ["ate4", "10mais"],
  },
  {
    id: "travessa-delicia-de-maracuja",
    category: "travessas",
    name: "Delícia de Maracujá",
    description: "Camada de brigadeiro de Ninho, mousse três leites, brigadeiro de maracujá, geleia de maracujá e bolo de baunilha.",
    sizes: PG(65, 130),
    photo: img("travessa-maracuja"),
    fits: ["ate4", "10mais"],
  },
  {
    id: "travessa-pudim",
    category: "travessas",
    name: "Pudim",
    description: "Camadas de brigadeiro de Ninho, mousse três leites, bolinho de baunilha, calda de caramelo e pudim.",
    sizes: [{ id: "G", label: "Grande", serves: "10 a 12 porções", price: 130 }],
    photo: img("travessa-pudim"),
    fits: ["10mais"],
  },
  {
    id: "travessa-abacaxi-com-coco",
    category: "travessas",
    name: "Abacaxi com Coco",
    description: "Camadas de brigadeiro de Ninho, mousse três leites, abacaxi, brigadeiro de coco e bolinho de baunilha.",
    sizes: PG(70, 140),
    art: img("azevinho"),
    fits: ["ate4", "10mais"],
  },
  {
    id: "travessa-ouro-branco",
    category: "travessas",
    name: "Ouro Branco",
    description: "Camada de brigadeiro branco, brigadeiro de chocolate, mousse três leites e bombom Ouro Branco.",
    sizes: PG(65, 130, "12 a 15 porções"),
    art: img("presente"),
    fits: ["ate4", "10mais"],
  },
  {
    id: "taca-choco-brownie",
    category: "tacas",
    name: "Choco Brownie",
    description: "Camadas de brigadeiro de chocolate, mousse de chocolate e brownie, finalizada com brigadeiro gourmet.",
    sizes: ONE(140, "serve 6 a 10 pessoas"),
    fits: ["6a10"],
  },
  {
    id: "taca-kinder-bueno",
    category: "tacas",
    name: "Kinder Bueno",
    description: "Camadas de brigadeiro de Ninho, mousse Bueno, Nutella e chocolate Kinder Bueno.",
    sizes: ONE(150, "serve 6 a 10 pessoas"),
    fits: ["6a10"],
  },
  {
    id: "taca-ninho-com-morango",
    category: "tacas",
    name: "Ninho com Morango",
    description: "Camadas de brigadeiro de Ninho, mousse três leites, morangos e bolinho de baunilha.",
    sizes: ONE(140, "serve 6 a 10 pessoas"),
    fits: ["6a10"],
  },
  {
    id: "torta-de-limao",
    category: "tortas",
    name: "Torta de Limão",
    description:
      "Combinação perfeita entre o doce e o cítrico: base crocante de biscoito amanteigado, recheio cremoso feito com suco natural de limão taiti e cobertura leve de merengue suíço.",
    sizes: ONE(150, "rende 10 porções grandes"),
    photo: img("torta-limao"),
    fits: ["10mais"],
  },
  {
    id: "torta-de-maracuja-com-chocolate",
    category: "tortas",
    name: "Torta de Maracujá com Chocolate",
    description:
      "Base de biscoito de chocolate, mousse de chocolate e mousse de maracujá, finalizada com geleia de maracujá artesanal.",
    sizes: ONE(200, "rende 10 porções grandes"),
    photo: img("torta-maracuja-chocolate"),
    fits: ["10mais"],
  },
  {
    id: "pudim-cremoso",
    category: "tortas",
    name: "Pudim Cremoso",
    description: "Clássico e irresistível, com textura macia e calda dourada de caramelo.",
    sizes: ONE(70, "rende 10 porções"),
    photo: img("pudim-cremoso"),
    fits: ["10mais"],
  },
];

export const PARTIES: { id: Party; label: string; hint: string }[] = [
  { id: "ate4", label: "Até 4 pessoas", hint: "Travessas pequenas, de 4 porções." },
  { id: "6a10", label: "6 a 10 pessoas", hint: "As taças de 1,250 litro." },
  { id: "10mais", label: "10 ou mais", hint: "Travessas grandes, tortas e pudim." },
  { id: "presente", label: "Para presentear", hint: "Chocotones na caixinha de Natal." },
];

/** Tamanho que já vem marcado quando a pessoa diz para quantos é a ceia. */
export function sizeForParty(product: Product, party: Party | null): SizeId {
  const want: SizeId | null = party === "ate4" ? "P" : party === "10mais" ? "G" : null;
  return product.sizes.find((s) => s.id === want)?.id ?? product.sizes[0].id;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const money = (value: number) => brl.format(value);
export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** "Serve 6 a 10 pessoas", "Aprox. 1 kg", "Grande, 10 a 12 porções". */
export const sizeText = (size: Size) => (size.id === "U" ? capitalize(size.serves) : `${size.label}, ${size.serves}`);

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

/** Nome como vai na mensagem: o grupo ajuda a loja a achar o doce ("Travessa Delícia de Morango"). */
export function fullName(product: Product) {
  if (product.category === "chocotones") return `Chocotone ${product.name}`;
  if (product.category === "travessas") return `Travessa ${product.name}`;
  if (product.category === "tacas") return `Taça ${product.name}`;
  return product.name;
}

export type CartItem = { id: string; size: SizeId; qty: number };
export type CartLine = { product: Product; size: Size; qty: number };
export type Receive = "retirada" | "entrega";
export type Payment = "PIX" | "Débito" | "Crédito";
export type Checkout = { name: string; receive: Receive | null; address: string; date: string; payment: Payment | null; note: string };

export const MAX_QTY = 10;

export function cartLines(items: readonly CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = productById(item.id);
    const size = product?.sizes.find((s) => s.id === item.size);
    return product && size ? [{ product, size, qty: item.qty }] : [];
  });
}

export const cartTotal = (lines: readonly CartLine[]) => lines.reduce((sum, l) => sum + l.size.price * l.qty, 0);

export function checkoutErrors(c: Checkout) {
  const errors: Partial<Record<"name" | "receive" | "address" | "payment", string>> = {};
  if (c.name.trim().length < 2) errors.name = "Escreva seu nome.";
  if (!c.receive) errors.receive = "Escolha retirada ou entrega.";
  if (c.receive === "entrega" && c.address.trim().length < 6) errors.address = "Escreva a rua, o número, o bairro e a cidade.";
  if (!c.payment) errors.payment = "Escolha como vai pagar.";
  return errors;
}

const dateLabel = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}` : "";
};

export function orderMessage(lines: readonly CartLine[], c: Checkout) {
  const items = lines
    .map(({ product, size, qty }) => {
      const detail = size.id === "U" ? size.serves : `${size.label.toLowerCase()} (${size.serves})`;
      return `• ${qty}x ${fullName(product)}, ${detail}: ${money(size.price * qty)}`;
    })
    .join("\n");
  const receive =
    c.receive === "entrega"
      ? `Entrega: ${c.address.trim()} (taxa conforme a região)`
      : `Retirada em ${STORE.city}, no horário combinado`;
  const about = [
    `Total dos doces: ${money(cartTotal(lines))}`,
    `Nome: ${c.name.trim()}`,
    receive,
    c.date && `Para o dia: ${dateLabel(c.date)}`,
    c.payment && `Pagamento: ${c.payment}, na ${c.receive === "entrega" ? "entrega" : "retirada"}`,
    c.note.trim() && `Observação: ${c.note.trim()}`,
  ].filter(Boolean);
  return [
    `Olá, ${STORE.short}! Quero encomendar do Menu de Natal:`,
    items,
    about.join("\n"),
    c.date ? "Pode confirmar se ainda tem vaga para essa data?" : "Pode me dizer quais datas ainda tem vaga?",
  ].join("\n\n");
}

export const whatsappLink = (message: string) => `https://wa.me/${ORDER_NUMBER}?text=${encodeURIComponent(message)}`;
