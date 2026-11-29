import { COMMERCE_PATH } from "./commercialRoutes";

/** The home receipt and commercial page describe the same three solutions. Prices stay in the proposal. */
export const commerceSolutions = [
  {
    id: "catalogo", name: "Catálogo", title: "Catálogo online", interest: "catalogo-online",
    idealFor: "Lojas e ferragens", goal: "Receber orçamentos",
    description: "Seu cliente encontra produtos, confere as informações e monta uma lista para negociar pelo WhatsApp.",
    items: ["Produtos e categorias", "Fotos e informações", "Lista de orçamento", "Contato pelo WhatsApp"],
    href: `${COMMERCE_PATH}#catalogo`,
    demoHref: "/templates/ferragem-total", demoTitle: "Uma loja de ferragens no celular",
    demoDescription: "Explore categorias, encontre produtos e monte uma lista de orçamento.",
  },
  {
    id: "cardapio", name: "Cardápio", title: "Cardápio online", interest: "cardapio-online",
    idealFor: "Lancherias e delivery", goal: "Receber pedidos",
    description: "Itens, preços e adicionais num só link. O cliente escolhe e chega ao atendimento com o pedido organizado.",
    items: ["Cardápio com fotos", "Categorias e adicionais", "Montagem do pedido", "Envio pelo WhatsApp"],
    href: `${COMMERCE_PATH}#cardapio`,
    demoHref: "/templates/cardapio-lancheria", demoTitle: "Da fome ao pedido",
    demoDescription: "Escolha um item, veja as opções e experimente a montagem do pedido.",
  },
  {
    id: "loja-virtual", name: "Loja virtual", title: "Loja virtual", interest: "loja-virtual",
    idealFor: "Venda pela internet", goal: "Vender online",
    description: "Para quem precisa avançar até a compra online, com carrinho, pagamento e entrega definidos para sua operação.",
    items: ["Vitrine com sua marca", "Categorias e produtos", "Carrinho e checkout", "Pagamento e entrega conforme escopo"],
    href: `${COMMERCE_PATH}#loja-virtual`,
    demoHref: "/templates/streetwear", demoTitle: "Uma coleção pronta para explorar",
    demoDescription: "Veja a apresentação dos produtos e o carrinho numa loja demonstrativa de moda.",
  },
] as const;

export const commerceAddons = [
  { title: "Design e conteúdo", text: "Identidade, fotos, banners e peças para apresentar seus produtos com a mesma linguagem em todos os canais." },
  { title: "Motion e vídeos", text: "Vídeos curtos para mostrar produtos, novidades e ofertas, com um caminho direto até sua vitrine." },
  { title: "Divulgação", text: "Google Ads e Meta Ads ligados ao catálogo, cardápio ou loja. Estratégia, gestão e verba de mídia definidas na proposta." },
  { title: "Páginas de campanha e busca local", text: "Landing pages para lançamentos e promoções, conteúdo e presença na busca conectados aos produtos da sua solução." },
] as const;
