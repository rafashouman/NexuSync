/**
 * Produtos da loja demonstrativa de moda (Vortex Atelier). Usados pela vitrine, pelas páginas de peça e pelo painel.
 * Preços e produtos são ilustrativos; as fotos são do Unsplash. O pedido sai pronto para o WhatsApp.
 */
export type CategoryFilter = "all" | "heavy-tees" | "acid-wash" | "longsleeve" | "accessories";

export type SizeType = "P" | "M" | "G" | "GG" | "XGG";
export const SIZES: SizeType[] = ["P", "M", "G", "GG", "XGG"];

export interface ColorOption {
  name: string;
  hex: string;
}

export interface ProductItem {
  id: string;
  /** Endereço da página da peça: /templates/streetwear/<slug>. */
  slug: string;
  code: string;
  name: string;
  subtitle: string;
  price: number;
  category: CategoryFilter;
  gsm: string;
  fit: string;
  image: string;
  backImage: string;
  colors: ColorOption[];
  /** Sem tamanhos: peça de tamanho único. */
  sizes: SizeType[] | null;
  badge?: string;
  description: string;
  details: [string, string][];
}

export const STORE = {
  name: "Vortex Atelier",
  path: "/templates/streetwear",
};

export const CATEGORY_LABELS: Record<Exclude<CategoryFilter, "all">, string> = {
  "heavy-tees": "Camisetas",
  "acid-wash": "Estonadas",
  longsleeve: "Manga longa",
  accessories: "Acessórios",
};

export function productPath(slug: string) {
  return `${STORE.path}/${slug}`;
}

export function getProduct(slug: string) {
  return PRODUCTS.find((product) => product.slug === slug);
}

export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Até três peças para "Combina com": primeiro de outras categorias, depois o resto. */
export function relatedTo(product: ProductItem) {
  const others = PRODUCTS.filter((p) => p.id !== product.id);
  return [...others.filter((p) => p.category !== product.category), ...others.filter((p) => p.category === product.category)].slice(0, 3);
}

export const PRODUCTS: ProductItem[] = [
  {
    id: "vx-01",
    slug: "camiseta-basica-algodao",
    code: "ARCH-001",
    name: "Camiseta básica de algodão",
    subtitle: "100% algodão • Gola redonda",
    price: 169.9,
    category: "heavy-tees",
    gsm: "Malha de algodão",
    fit: "Modelagem ampla",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1000&q=85",
    colors: [{ name: "Cru", hex: "#E6E2D8" }, { name: "Azul", hex: "#1D4ED8" }, { name: "Preto", hex: "#18181B" }],
    sizes: SIZES,
    badge: "Básico da loja",
    description:
      "Camiseta lisa de algodão, com gola redonda e costura reforçada. Uma peça confortável para combinar com jeans, bermuda ou calça de moletom.",
    details: [["Tecido", "100% algodão"], ["Gola", "Redonda, com ribana"], ["Lavagem", "Máquina, água fria, do avesso"]],
  },
  {
    id: "vx-02",
    slug: "camiseta-estonada",
    code: "ARCH-002",
    name: "Camiseta estonada",
    subtitle: "Malha macia • Efeito lavado",
    price: 189.9,
    category: "acid-wash",
    gsm: "Malha de algodão",
    fit: "Ombro levemente caído",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85",
    colors: [{ name: "Cinza", hex: "#475569" }, { name: "Terracota", hex: "#C2410C" }],
    sizes: SIZES,
    badge: "Novidade",
    description:
      "Camiseta de algodão com lavagem estonada e visual despojado. O acabamento pode apresentar pequenas variações de tom entre as peças.",
    details: [["Tecido", "Algodão com lavagem estonada"], ["Caimento", "Ombro levemente caído"], ["Atenção", "Cada peça tem um tom um pouco diferente"]],
  },
  {
    id: "vx-03",
    slug: "camiseta-estampada",
    code: "ARCH-003",
    name: "Camiseta com estampa",
    subtitle: "Estampa na frente • Toque macio",
    price: 159.9,
    category: "heavy-tees",
    gsm: "Malha de algodão",
    fit: "Modelagem reta",
    image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85",
    colors: [{ name: "Branco", hex: "#FFFFFF" }, { name: "Azul", hex: "#1D4ED8" }],
    sizes: SIZES,
    description:
      "Camiseta de algodão com estampa frontal e gola redonda. Fácil de combinar para sair, trabalhar ou usar no fim de semana.",
    details: [["Tecido", "100% algodão"], ["Estampa", "Silk na frente"], ["Caimento", "Reto, sem apertar"]],
  },
  {
    id: "vx-04",
    slug: "camiseta-manga-longa",
    code: "ARCH-004",
    name: "Camiseta manga longa",
    subtitle: "Manga longa • Punho canelado",
    price: 219.9,
    category: "longsleeve",
    gsm: "Malha encorpada",
    fit: "Modelagem ampla",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=85",
    colors: [{ name: "Preto", hex: "#18181B" }, { name: "Creme", hex: "#F5F5F0" }],
    sizes: SIZES,
    badge: "Para dias mais frescos",
    description:
      "Camiseta de manga longa em malha encorpada, com punhos canelados. Vai bem sozinha nos dias amenos ou por baixo de uma jaqueta.",
    details: [["Tecido", "Malha de algodão encorpada"], ["Punhos", "Canelados"], ["Caimento", "Amplo"]],
  },
  {
    id: "vx-05",
    slug: "camiseta-lisa-conforto",
    code: "ARCH-005",
    name: "Camiseta lisa conforto",
    subtitle: "100% algodão • Para o dia a dia",
    price: 174.9,
    category: "acid-wash",
    gsm: "Malha de algodão",
    fit: "Modelagem ampla",
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
    colors: [{ name: "Oliva", hex: "#4D5B3A" }, { name: "Cru", hex: "#E6E2D8" }],
    sizes: SIZES,
    description:
      "Camiseta lisa com toque macio e caimento solto. Uma opção básica para quem prefere conforto e combinações simples.",
    details: [["Tecido", "100% algodão"], ["Toque", "Macio, pré-lavado"], ["Caimento", "Solto"]],
  },
  {
    id: "vx-06",
    slug: "kit-bolsa-lona-bone",
    code: "ARCH-006",
    name: "Kit bolsa de lona e boné",
    subtitle: "Dois acessórios para o dia a dia",
    price: 139.9,
    category: "accessories",
    gsm: "Lona de algodão",
    fit: "Boné com regulagem",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
    colors: [{ name: "Cru", hex: "#D6D3C9" }],
    sizes: null,
    badge: "Kit de acessórios",
    description:
      "Bolsa de lona com alças reforçadas e bolso interno, acompanhada de boné com regulagem. Um kit prático para passeios, compras e uso diário.",
    details: [["Bolsa", "Lona de algodão, bolso interno"], ["Boné", "Tamanho único, com regulagem"], ["No kit", "1 bolsa e 1 boné"]],
  },
];
