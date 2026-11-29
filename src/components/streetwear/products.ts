/** Produtos da loja demonstrativa de moda (Vortex Atelier). Usados pela vitrine e pelo painel de gestão. */
export type CategoryFilter = "all" | "heavy-tees" | "acid-wash" | "longsleeve" | "accessories";

export interface ColorOption {
  name: string;
  hex: string;
}

export interface ProductItem {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  category: CategoryFilter;
  gsm: string;
  fit: string;
  image: string;
  backImage: string;
  colors: ColorOption[];
  badge?: string;
  stockLeft: number;
  description: string;
}


export const PRODUCTS: ProductItem[] = [
  {
    id: "vx-01",
    code: "ARCH-001",
    name: "Camiseta básica de algodão",
    subtitle: "100% algodão • Gola redonda",
    price: 169.9,
    originalPrice: 219.9,
    category: "heavy-tees",
    gsm: "Malha de algodão",
    fit: "Modelagem ampla",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1000&q=85",
    colors: [{"name":"Cru","hex":"#E6E2D8"},{"name":"Azul","hex":"#1D4ED8"},{"name":"Preto","hex":"#18181B"}],
    badge: "Mais vendida",
    stockLeft: 7,
    description:
      "Camiseta lisa de algodão, com gola redonda e costura reforçada. Uma peça confortável para combinar com jeans, bermuda ou calça de moletom.",
  },
  {
    id: "vx-02",
    code: "ARCH-002",
    name: "Camiseta estonada",
    subtitle: "Malha macia • Efeito lavado",
    price: 189.9,
    category: "acid-wash",
    gsm: "Malha de algodão",
    fit: "Ombro levemente caído",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85",
    colors: [{"name":"Cinza","hex":"#475569"},{"name":"Terracota","hex":"#C2410C"}],
    badge: "Novidade",
    stockLeft: 4,
    description:
      "Camiseta de algodão com lavagem estonada e visual despojado. O acabamento pode apresentar pequenas variações de tom entre as peças.",
  },
  {
    id: "vx-03",
    code: "ARCH-003",
    name: "Camiseta com estampa",
    subtitle: "Estampa na frente • Toque macio",
    price: 159.9,
    category: "heavy-tees",
    gsm: "Malha de algodão",
    fit: "Modelagem reta",
    image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85",
    colors: [{"name":"Branco","hex":"#FFFFFF"},{"name":"Azul","hex":"#1D4ED8"}],
    stockLeft: 12,
    description:
      "Camiseta de algodão com estampa frontal e gola redonda. Fácil de combinar para sair, trabalhar ou usar no fim de semana.",
  },
  {
    id: "vx-04",
    code: "ARCH-004",
    name: "Camiseta manga longa",
    subtitle: "Manga longa • Punho canelado",
    price: 219.9,
    originalPrice: 259.9,
    category: "longsleeve",
    gsm: "Malha encorpada",
    fit: "Modelagem ampla",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=85",
    colors: [{"name":"Preto","hex":"#18181B"},{"name":"Creme","hex":"#F5F5F0"}],
    badge: "Para dias mais frescos",
    stockLeft: 5,
    description:
      "Camiseta de manga longa em malha encorpada, com punhos canelados. Vai bem sozinha nos dias amenos ou por baixo de uma jaqueta.",
  },
  {
    id: "vx-05",
    code: "ARCH-005",
    name: "Camiseta lisa conforto",
    subtitle: "100% algodão • Para o dia a dia",
    price: 174.9,
    category: "acid-wash",
    gsm: "Malha de algodão",
    fit: "Modelagem ampla",
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
    colors: [{"name":"Verde","hex":"#65A30D"},{"name":"Cru","hex":"#E6E2D8"}],
    stockLeft: 9,
    description:
      "Camiseta lisa com toque macio e caimento solto. Uma opção básica para quem prefere conforto e combinações simples.",
  },
  {
    id: "vx-06",
    code: "ARCH-006",
    name: "Kit bolsa de lona e boné",
    subtitle: "Dois acessórios para o dia a dia",
    price: 139.9,
    category: "accessories",
    gsm: "Lona de algodão",
    fit: "Boné com regulagem",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
    backImage: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
    colors: [{"name":"Cru","hex":"#D6D3C9"}],
    badge: "Kit de acessórios",
    stockLeft: 3,
    description:
      "Bolsa de lona com alças reforçadas e bolso interno, acompanhada de boné com regulagem. Um kit prático para passeios, compras e uso diário.",
  },
];
