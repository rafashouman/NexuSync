/**
 * Cardápio 50: Farofa Burguer.
 * Itens e preços passados pelo cliente. Para outra lanchonete, é este arquivo que muda.
 * As fotos são de referência, de bancos livres (créditos em lanchonete/FOTOS.md), e se repetem entre itens
 * parecidos: não são os lanches da casa. Troque pelas fotos reais quando houver.
 * Preços em centavos.
 */

export const STORE = {
  name: "Farofa Burguer",
  tagline: "Hambúrguer no pão de sal, cachorro-quente, açaí no copo e batata frita.",
  basePath: "/templates/cardapio-50",
  logo: "/images/farofa-burguer/logo.png",
  /** DDI + DDD + número: é para cá que o pedido vai. Ainda é o número da demonstração. */
  whatsapp: "5522999549813",
  whatsappLabel: "(22) 99954-9813",
  /** Taxa de entrega em centavos. `null`: a taxa é combinada pelo WhatsApp. */
  deliveryFee: null as number | null,
};

export type IconKey = "burger" | "picanha" | "dog" | "sanduiche" | "acai" | "batata";

export type Category = { slug: string; name: string; short: string; icon: IconKey };

export const CATEGORIES: Category[] = [
  { slug: "hamburgueres", name: "Hambúrgueres", short: "Hambúrgueres", icon: "burger" },
  { slug: "picanha", name: "Hambúrgueres de picanha", short: "Picanha", icon: "picanha" },
  { slug: "cachorro-quente", name: "Cachorro-quente", short: "Cachorro-quente", icon: "dog" },
  { slug: "paulistinha", name: "Paulistinha", short: "Paulistinha", icon: "sanduiche" },
  { slug: "acai", name: "Açaí no copo", short: "Açaí", icon: "acai" },
  { slug: "batata", name: "Batata frita", short: "Batata frita", icon: "batata" },
];

export type Choice = { label: string; options: string[] };

export type MenuItem = {
  slug: string;
  category: string;
  name: string;
  description: string;
  price: number;
  /** Foto de referência; sem ela, aparece o ícone da categoria. */
  image?: string;
  /** Escolhas obrigatórias, feitas na própria lista. */
  choices?: Choice[];
};

const PHOTO = {
  burger: "/images/lanchonete/x-burguer.jpg",
  salada: "/images/lanchonete/x-salada.jpg",
  tudo: "/images/lanchonete/x-tudo.jpg",
  dog: "/images/lanchonete/cachorro-quente.jpg",
  dog2: "/images/dog-acai/dog.webp",
  sanduiche: "/images/lanchonete/sanduiche-pernil.jpg",
  acai: "/images/lanchonete/acai-tigela.jpg",
  acai2: "/images/dog-acai/acai.webp",
  batata: "/images/lanchonete/batata-frita.jpg",
};

const CREME: Choice[] = [{ label: "Creme", options: ["Cheddar", "Catupiry"] }];
const DOG = "Pão, molho, milho, ervilha, ovo de codorna, batata palha, queijo ralado, catchup e maionese.";
const acai = (ml: number, extras: number, price: number): MenuItem => ({
  slug: `acai-${ml}`,
  category: "acai",
  name: `Açaí ${ml} ml`,
  price,
  image: ml <= 400 ? PHOTO.acai2 : PHOTO.acai,
  description: `Copo de ${ml} ml com ${extras} ${extras === 1 ? "complemento" : "complementos"}. Diga quais nas observações do pedido.`,
});

export const ITEMS: MenuItem[] = [
  // Hambúrgueres
  { slug: "hamburguer", category: "hamburgueres", name: "Hambúrguer", price: 1400, image: PHOTO.salada,
    description: "Pão de sal, carne, ovo, salada e batata palha." },
  { slug: "x-burguer", category: "hamburgueres", name: "X-burguer", price: 1600, image: PHOTO.burger,
    description: "Pão de sal, carne, ovo, queijo, salada e batata palha." },
  { slug: "x-presunto", category: "hamburgueres", name: "X-presunto", price: 1800, image: PHOTO.salada,
    description: "Pão de sal, carne, ovo, queijo, presunto, salada e batata palha." },
  { slug: "x-calabresa", category: "hamburgueres", name: "X-calabresa", price: 2000, image: PHOTO.tudo,
    description: "Pão de sal, carne, ovo, calabresa, queijo, presunto, salada e batata palha." },
  { slug: "hause-burguer", category: "hamburgueres", name: "Hause Burguer", price: 2200, image: PHOTO.burger,
    description: "Pão de sal, 2 carnes, 2 ovos, 2 queijos, presunto, salada e batata palha." },
  { slug: "x-bacon", category: "hamburgueres", name: "X-bacon", price: 2400, image: PHOTO.tudo,
    description: "Pão de sal, carne, ovo, bacon, queijo, presunto, salada e batata palha." },
  { slug: "x-frango", category: "hamburgueres", name: "X-frango", price: 2600, image: PHOTO.salada, choices: CREME,
    description: "Pão de sal, carne, ovo, frango, queijo, presunto, milho, salada e batata palha. Com cheddar ou catupiry." },
  { slug: "x-tudo", category: "hamburgueres", name: "X-tudo", price: 2800, image: PHOTO.tudo,
    description: "Pão de sal, carne, ovo, bacon, calabresa, queijo, presunto, milho, salada e batata palha." },
  { slug: "farofa-burguer", category: "hamburgueres", name: "Farofa Burguer", price: 3200, image: PHOTO.tudo, choices: CREME,
    description: "Pão de sal, carne, ovo, bacon, calabresa, frango, queijo, presunto, salada e batata palha. Com cheddar ou catupiry." },
  { slug: "mata-fome", category: "hamburgueres", name: "Mata Fome", price: 3700, image: PHOTO.tudo, choices: CREME,
    description: "Pão de sal, 2 carnes, 2 ovos, bacon, calabresa, frango, queijo, presunto, milho, salada e batata palha. Com cheddar ou catupiry." },

  // Picanha
  { slug: "x-picanha", category: "picanha", name: "X-picanha", price: 2200, image: PHOTO.burger,
    description: "Pão de sal, carne de picanha, ovo, presunto, queijo, salada e batata palha." },
  { slug: "x-picanha-bacon", category: "picanha", name: "X-picanha bacon", price: 2400, image: PHOTO.tudo,
    description: "Pão de sal, carne de picanha, bacon, ovo, queijo, presunto, salada e batata palha." },
  { slug: "x-picanha-calabresa", category: "picanha", name: "X-picanha calabresa", price: 2600, image: PHOTO.tudo,
    description: "Pão de sal, carne de picanha, calabresa, ovo, presunto, queijo, salada e batata palha." },
  { slug: "x-picanha-frango", category: "picanha", name: "X-picanha de frango", price: 2900, image: PHOTO.salada,
    description: "Pão de sal, carne de picanha, frango, ovo, presunto, queijo, salada e batata palha." },
  { slug: "da-casa-picanha", category: "picanha", name: "Da casa picanha", price: 3300, image: PHOTO.tudo, choices: CREME,
    description: "Pão de sal, carne de picanha, ovo, frango, calabresa, bacon, queijo, presunto, salada e batata palha. Com cheddar ou catupiry." },
  { slug: "x-picanha-duplo", category: "picanha", name: "X-picanha duplo", price: 3900, image: PHOTO.burger,
    description: "Pão de sal, 2 carnes de picanha, 2 ovos, 2 queijos, 2 presuntos, salada e batata palha." },

  // Cachorro-quente
  { slug: "dog-salsicha", category: "cachorro-quente", name: "Cachorro-quente de salsicha", price: 1800, image: PHOTO.dog, description: DOG },
  { slug: "dog-linguica", category: "cachorro-quente", name: "Cachorro-quente de linguiça", price: 2000, image: PHOTO.dog2, description: DOG },
  { slug: "dog-frango", category: "cachorro-quente", name: "Cachorro-quente de frango", price: 2300, image: PHOTO.dog, description: DOG },

  // Paulistinha
  { slug: "paulistinha", category: "paulistinha", name: "Paulistinha", price: 3800, image: PHOTO.sanduiche, choices: CREME,
    description: "Contrafilé, bacon, calabresa, salada, cebola e milho. Com cheddar ou catupiry." },

  // Açaí
  acai(200, 1, 1200),
  acai(400, 2, 2500),
  acai(500, 3, 3000),
  acai(600, 4, 3500),
  acai(700, 5, 4000),

  // Batata frita
  { slug: "batata-p", category: "batata", name: "Batata frita P", price: 1200, image: PHOTO.batata, description: "Porção pequena." },
  { slug: "batata-m", category: "batata", name: "Batata frita M", price: 2500, image: PHOTO.batata, description: "Porção média." },
];

const bySlug = new Map(ITEMS.map((item) => [item.slug, item]));

export const getItem = (slug: string) => bySlug.get(slug);
export const getCategory = (slug: string) => CATEGORIES.find((category) => category.slug === slug);

export function money(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function whatsappUrl(message: string) {
  return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`;
}
