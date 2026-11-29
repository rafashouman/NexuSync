import { sitePlans } from "@/data/sitePlans";
import { waLink } from "@/lib/site-config";

export const presence = sitePlans.find((plan) => plan.name === "Presence")!;

/** Receipt lines must be real Presence features (src/data/sitePlans.ts), never hand-written. */
const RECEIPT_FEATURES = [
  "Site com múltiplas páginas",
  "Layout personalizado para sua marca",
  "Catálogo de produtos ou serviços",
  "Pedidos de delivery via WhatsApp",
  "SEO básico para mecanismos de busca",
  "Configuração de domínio próprio",
  "Orientação para atualização do conteúdo",
];
export const receiptItems = RECEIPT_FEATURES.filter((item) => presence.features.includes(item));

export const presenceWhatsApp = waLink(presence.waMessage);
export const contactWhatsApp = waLink("Olá! Vim pela NexuSync e quero colocar meu comércio online.");
export const EMAIL = "contato@nexusync.online";
export const WA_DISPLAY = "51 99358-3936";

export const go = sitePlans.find((plan) => plan.name === "Go")!;
export const pulse = sitePlans.find((plan) => plan.name === "Pulse")!;

/** Linhas do recibo de cada plano: sempre itens reais de sitePlans, nunca escritos à mão. */
const PLAN_RECEIPTS = {
  Go: {
    interest: "landing-page",
    features: [
      "Estrutura de até 3 páginas ou seções principais",
      "Design responsivo para celular, tablet e desktop",
      "Mini catálogo ou mini cardápio",
      "Botão de contato pelo WhatsApp",
      "Formulário de contato",
      "Configuração básica de SEO",
      "Publicação e configuração inicial do site",
    ],
  },
  Presence: { interest: "institucional", features: RECEIPT_FEATURES },
  Pulse: {
    interest: "loja-virtual",
    features: [
      "Pequenos e-commerces",
      "Configuração inicial da loja virtual",
      "Configuração de categorias e páginas de produto",
      "Integração com meios de pagamento compatíveis",
      "Configuração de frete ou entrega, quando aplicável",
      "SEO técnico básico",
      "Testes de navegação e compra",
    ],
  },
} as const;

/** Os três planos do simulador. O Pulse aparece como "Consulte": o valor depende do escopo. */
export const planOptions = sitePlans.map((plan) => {
  const receipt = PLAN_RECEIPTS[plan.name as keyof typeof PLAN_RECEIPTS];
  return {
    name: plan.name,
    price: plan.price,
    originalPrice: plan.originalPrice,
    badge: "badge" in plan ? plan.badge : undefined,
    idealFor: plan.idealFor,
    deliveryTime: plan.deliveryTime,
    consult: plan.name === "Pulse",
    interest: receipt.interest,
    items: (receipt.features as readonly string[]).filter((item) => plan.features.includes(item)),
  };
});

/** Link do pedido de proposta (mesmo destino do antigo orçamento: formulário de contato). */
export function proposalHref(source: "header" | "hero" | "sites", interest = "loja-virtual") {
  return `/contato?interest=${interest}&source=${source}#orcamento`;
}

export const attempts = [
  { name: "Instagram", up: "desperta curiosidade e mantém sua marca presente.", down: "serviços, preços e detalhes se perdem no feed." },
  { name: "Perfil da Empresa no Google", up: "mostra endereço, horário e avaliações.", down: "não tem espaço para mostrar seu trabalho de verdade." },
  { name: "Fotos avulsas", up: "mostram os produtos rapidamente.", down: "preços e disponibilidade ficam difíceis de atualizar." },
  { name: "Apps de delivery", up: "aproximam quem quer fazer um pedido.", down: "regras e custos dependem do aplicativo." },
  { name: "Vitrine física", up: "mostra seus produtos para quem passa.", down: "não alcança quem procura pelo celular." },
  { name: "WhatsApp", up: "conversa direta com quem quer comprar.", down: "você responde as mesmas perguntas o dia todo." },
] as const;

export const phases = [
  ["Entendemos seu comércio", "Conte o que você vende e como recebe seus pedidos hoje."],
  ["Escolhemos a solução", "Catálogo, cardápio ou loja. Escopo, preço e prazo antes de decidir."],
  ["Preparamos sua vitrine", "Aplicamos sua marca e organizamos os produtos conforme a proposta."],
  ["Colocamos no ar", "Publicamos após sua aprovação e mostramos como usar sua solução."],
] as const;

export const pillars = [
  { title: "Sua vitrine", text: "Produtos organizados para facilitar a escolha e o pedido.", href: "/#entregaveis", cta: "Conheça as soluções" },
  { title: "Gestão e produtividade", text: "Ferramentas para acompanhar o comércio, conforme os módulos disponíveis.", href: "/apps", cta: "Conheça os aplicativos" },
  { title: "Experiências que engajam", text: "Vitrines interativas e campanhas que ajudam o cliente a explorar seus produtos.", href: "/templates", cta: "Experimente as demonstrações" },
  { title: "Crescimento", text: "Design, conteúdo e campanhas como complementos para levar pessoas até sua vitrine.", href: "/contato?interest=loja-virtual#orcamento", cta: "Converse com a gente" },
] as const;

export const faqs = [
  ["Qual solução combina com meu comércio?", "O catálogo ajuda a mostrar produtos e receber orçamentos. O cardápio facilita a escolha e o pedido. A loja virtual atende quem precisa de carrinho e compra online. Definimos a opção conforme seu negócio."],
  ["Quanto custa colocar meu negócio online?", "O investimento depende da solução, do volume de produtos e dos recursos necessários. Você recebe uma proposta com implantação, manutenção quando aplicável, prazo e escopo antes de decidir."],
  ["Posso receber pedidos pelo WhatsApp?", "Sim, quando previsto na solução. Você pode organizar produtos e receber pedidos ou listas de orçamento pelo WhatsApp."],
  ["Posso contratar gestão e divulgação?", "Os módulos de gestão e serviços de design, conteúdo e tráfego complementam a solução, conforme a disponibilidade e o escopo contratado."],
  ["O site vai aparecer no Google?", "A configuração de SEO depende do escopo. Ela prepara a vitrine para mecanismos de busca, mas não garante posição nem indexação."],
  ["Domínio e hospedagem estão incluídos?", "O registro, hospedagem e renovações são definidos na proposta."],
  ["Funciona no celular?", "Sim. As vitrines são adaptadas para celular, tablet e computador, com foco na navegação e na escolha dos produtos."],
] as const;
