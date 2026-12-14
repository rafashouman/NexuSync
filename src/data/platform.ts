import { PLATFORM_PATH } from "./commercialRoutes";

/** Status must follow the real stage of each module: never present a future module as available. */
export type ModuleStatus = "disponivel" | "desenvolvimento";
export const moduleStatusLabel: Record<ModuleStatus, string> = {
  disponivel: "Disponível conforme a solução",
  desenvolvimento: "Em desenvolvimento",
};

export const managementModules = [
  { id: "produtos", title: "Seus produtos", text: "Cadastro, preços e categorias.", status: "disponivel" },
  { id: "pedidos", title: "Seus pedidos", text: "Acompanhe o que está chegando.", status: "disponivel" },
  { id: "estoque", title: "Seu estoque", text: "Organize entradas e saídas.", status: "disponivel" },
  { id: "resultados", title: "Seus resultados", text: "Entenda o desempenho do negócio.", status: "disponivel" },
] as const satisfies readonly { id: string; title: string; text: string; status: ModuleStatus }[];

/** Growth services are reasons to hire and keep the platform, not standalone offers. */
export const growthResources = [
  { id: "design", title: "Design", text: "Produtos que despertam interesse.", detail: "Identidade, fotos, banners e peças com a mesma linguagem da sua vitrine." },
  { id: "motion", title: "Motion design", text: "Conteúdos que chamam atenção.", detail: "Vídeos curtos para mostrar produtos, novidades e ofertas." },
  { id: "trafego", title: "Tráfego pago", text: "Campanhas que levam pessoas à sua vitrine.", detail: "Google Ads e Meta Ads ligados ao catálogo, cardápio ou loja. Verba de mídia à parte." },
  { id: "busca", title: "Busca no Google", text: "Seu negócio mais fácil de encontrar.", detail: "Páginas e informações preparadas para a busca. Sem promessa de posição." },
  { id: "gamificacao", title: "Gamificação", text: "Experiências que incentivam o cliente a voltar.", detail: "Minijogos e desafios ligados a campanhas e recompensas que você define." },
  { id: "landing", title: "Landing pages", text: "Campanhas e promoções com destino próprio.", detail: "Uma página para cada lançamento, levando direto aos seus produtos." },
] as const;

/** Concepts, not shipped products: the page labels them as ideas in development. */
export const gameIdeas = [
  { title: "Monte seu hambúrguer", for: "Para hamburguerias", text: "Um minijogo de habilidade em que o cliente monta lanches e pode desbloquear um cupom ao completar o desafio." },
  { title: "Pizza perfeita", for: "Para pizzarias", text: "Reproduzir uma combinação de ingredientes para desbloquear uma promoção específica." },
  { title: "Caça às ferramentas", for: "Para ferragens", text: "Encontrar produtos no catálogo para descobrir ofertas e conhecer novas categorias." },
  { title: "Caça às ofertas", for: "Para lojas e catálogos", text: "Descobrir produtos promocionais escondidos numa experiência interativa." },
] as const;

export const platformLinks = {
  gestao: `${PLATFORM_PATH}#gestao`,
  crescimento: `${PLATFORM_PATH}#crescimento`,
  gamificacao: `${PLATFORM_PATH}#gamificacao`,
} as const;

/** Projects are grouped by type of business. "cliente" = real brand used with authorization; "demo" = fictional brand. */
export const projects = [
  {
    kind: "cliente", segment: "Ferragens e materiais", brand: "Total Lar", loja: "ferragem", solution: "Catálogo online",
    text: "Catálogo com categorias, fichas de produto, carrinho e pedido pelo WhatsApp, usando a marca da loja.",
    status: "Em implantação", href: "/templates/ferragem-total",
  },
  {
    kind: "demo", segment: "Lancherias e trailers", brand: "Lanches da Restinga", loja: "lancheria", solution: "Cardápio online",
    text: "Explore como funciona a experiência de um pedido online: escolha, adicionais e envio.",
    status: "Demonstração", href: "/templates/cardapio-lancheria",
  },
  {
    kind: "demo", segment: "Hamburguerias", brand: "Kobra Burger Fire", loja: "lancheria", solution: "Cardápio, cozinha e reservas",
    text: "Pedido no balcão, tela de cozinha com cronômetro por pedido e reserva de mesas, numa operação de hamburgueria.",
    status: "Demonstração", href: "/templates/reservas",
  },
  {
    kind: "demo", segment: "Delivery", brand: "Dog & Açaí", loja: "cafe", solution: "Mini cardápio",
    text: "Um cardápio enxuto, direto ao pedido no WhatsApp, para quem está começando.",
    status: "Demonstração", href: "/templates/dog-e-acai",
  },
  {
    kind: "demo", segment: "Moda e varejo", brand: "Vortex Atelier", loja: "moda", solution: "Loja virtual",
    text: "Coleção, página de cada peça e sacola com pedido no WhatsApp numa loja demonstrativa de moda.",
    status: "Demonstração", href: "/templates/streetwear",
  },
] as const;
