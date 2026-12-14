import { SOLUTION_PATHS } from "./commercialRoutes";

/** The home receipt, /solucoes and the three product pages describe the same three solutions.
 *  Prices stay in the proposal. Each product tells its own short story (4 moments). */
export const commerceSolutions = [
  {
    id: "catalogo", name: "Catálogo", title: "Catálogo online", interest: "catalogo-online",
    idealFor: "Lojas e ferragens", goal: "Receber orçamentos",
    audience: "Para lojas, ferragens e distribuidores.",
    description: "Seu cliente encontra produtos, confere as informações e monta uma lista para negociar pelo WhatsApp.",
    items: ["Produtos e categorias", "Fotos e informações", "Lista de orçamento", "Contato pelo WhatsApp"],
    href: SOLUTION_PATHS.catalogo,
    demoHref: "/templates/ferragem-total", demoTitle: "Uma loja de ferragens no celular",
    demoDescription: "Explore categorias, encontre produtos e monte uma lista de orçamento.",
    headline: "Pare de mandar fotos.", headlineHi: "Envie sua vitrine.",
    lead: "Seus produtos organizados. Seus orçamentos mais simples. Um link com fotos, medidas e informações para o cliente montar a lista e pedir orçamento pelo WhatsApp.",
    storyTitle: "Da pergunta ao orçamento.",
    story: [
      ["Procura", "Um cliente procura um produto.", "Pelo celular, ele quer saber se você tem o que precisa antes de ir até a loja."],
      ["Encontra", "Medidas, fotos e informações.", "Categorias, busca e detalhes técnicos mostram o produto certo sem troca de mensagens."],
      ["Monta a lista", "Uma lista, um pedido de orçamento.", "Ele junta os itens que precisa e envia tudo de uma vez."],
      ["Você recebe", "A solicitação chega organizada.", "Produtos e quantidades prontos para você responder com o orçamento."],
    ],
    highlights: [
      ["Busca e categorias", "O cliente encontra o produto pelo nome ou pela seção da loja."],
      ["Informações técnicas", "Medidas, marcas e detalhes que fazem diferença na escolha."],
      ["Lista de orçamento", "Vários itens numa só mensagem, sem perguntar um por um."],
      ["Compartilhamento", "Cada produto tem um link próprio para enviar a quem perguntar."],
    ],
    cta: "Quero meu catálogo online",
    metaTitle: "Catálogo Online para Lojas e Ferragens | NexuSync",
    metaDescription: "Catálogo online com sua marca: produtos, fotos e medidas organizados e lista de orçamento pelo WhatsApp. Para lojas, ferragens e distribuidores.",
  },
  {
    id: "cardapio", name: "Cardápio", title: "Cardápio online", interest: "cardapio-online",
    idealFor: "Lancherias e delivery", goal: "Receber pedidos",
    audience: "Para lancherias, pizzarias e deliverys.",
    description: "Itens, preços e adicionais num só link. O cliente escolhe e chega ao atendimento com o pedido organizado.",
    items: ["Cardápio com fotos", "Categorias e adicionais", "Montagem do pedido", "Envio pelo WhatsApp"],
    href: SOLUTION_PATHS.cardapio,
    demoHref: "/templates/cardapio-lancheria", demoTitle: "Da fome ao pedido",
    demoDescription: "Escolha um item, veja as opções e experimente a montagem do pedido.",
    headline: "Menos perguntas.", headlineHi: "Mais pedidos.",
    lead: "Seu cliente escolhe. Você prepara. Sem complicação. Um canal de pedidos com a sua marca, sem comissão da NexuSync por pedido.",
    storyTitle: "Da fome ao pedido.",
    story: [
      ["Fome", "O cliente está com fome.", "Ele abre o link do seu cardápio pelo Instagram, pelo WhatsApp ou pelo Google."],
      ["Escolhe", "Fotos, preços e categorias.", "Ele vê tudo o que você oferece e escolhe o lanche sem precisar perguntar."],
      ["Personaliza", "Adicionais, observações e envio.", "Ele monta o pedido do jeito que quer e envia."],
      ["Você prepara", "O pedido chega organizado.", "Itens, adicionais e observações prontos para a cozinha."],
    ],
    highlights: [
      ["Canal próprio", "Sem comissão da NexuSync por pedido. Taxas de meios de pagamento, quando houver, são do provedor."],
      ["Adicionais e combos", "Opções e observações configuradas conforme o seu cardápio."],
      ["Pedido pronto", "Itens e valores organizados na mensagem que chega até você."],
      ["Atualização simples", "Preços e itens em dia, conforme o que estiver previsto na proposta."],
    ],
    cta: "Quero meu cardápio online",
    metaTitle: "Cardápio Online para Lancherias e Delivery | NexuSync",
    metaDescription: "Cardápio online com sua marca: fotos, adicionais e pedido organizado pelo WhatsApp, sem comissão da NexuSync por pedido. Para lancherias, pizzarias e deliverys.",
  },
  {
    id: "loja-virtual", name: "Loja virtual", title: "Loja virtual", interest: "loja-virtual",
    idealFor: "Venda pela internet", goal: "Vender online",
    audience: "Para comércios que querem vender online.",
    description: "Para quem precisa avançar até a compra online, com carrinho, pagamento e entrega definidos para sua operação.",
    items: ["Vitrine com sua marca", "Categorias e produtos", "Carrinho e checkout", "Pagamento e entrega conforme escopo"],
    href: SOLUTION_PATHS["loja-virtual"],
    demoHref: "/templates/streetwear", demoTitle: "Uma coleção pronta para explorar",
    demoDescription: "Veja a coleção, a página de cada peça e a sacola que manda o pedido pronto no WhatsApp, numa loja demonstrativa de moda.",
    headline: "Sua loja não precisa fechar", headlineHi: "quando você fecha.",
    lead: "Uma loja online com a identidade do seu negócio. Carrinho, pagamento e entrega definidos para a sua operação.",
    storyTitle: "Da vitrine à entrega.",
    story: [
      ["Descobre", "O cliente descobre seus produtos.", "Uma vitrine com a sua marca, organizada por coleções e categorias."],
      ["Escolhe", "Adiciona ao carrinho.", "Tamanhos, variações e valores claros antes de decidir."],
      ["Compra", "Finaliza a compra online.", "Pagamento e frete conforme os meios definidos na proposta."],
      ["Você envia", "O lojista prepara o envio.", "O pedido chega com os dados para separar e entregar."],
    ],
    highlights: [
      ["Sua marca", "Domínio, cores e linguagem do seu negócio, não de um marketplace."],
      ["Carrinho e checkout", "O caminho completo até a compra, testado antes de publicar."],
      ["Pagamento e frete", "Integrados conforme o escopo e os meios compatíveis."],
      ["Seus clientes", "O relacionamento fica com você, sem intermediário."],
    ],
    cta: "Quero minha loja virtual",
    metaTitle: "Loja Virtual com Sua Marca para Pequenos Comércios | NexuSync",
    metaDescription: "Loja virtual com sua marca, carrinho, checkout, pagamento e entrega definidos para sua operação. Para comércios que querem vender pela internet.",
  },
] as const;

export type CommerceSolution = (typeof commerceSolutions)[number];

export const commerceAddons = [
  { title: "Design e conteúdo", text: "Identidade, fotos, banners e peças para apresentar seus produtos com a mesma linguagem em todos os canais." },
  { title: "Motion e vídeos", text: "Vídeos curtos para mostrar produtos, novidades e ofertas, com um caminho direto até sua vitrine." },
  { title: "Divulgação", text: "Google Ads e Meta Ads ligados ao catálogo, cardápio ou loja. Estratégia, gestão e verba de mídia definidas na proposta." },
  { title: "Páginas de campanha e busca local", text: "Landing pages para lançamentos e promoções, conteúdo e presença na busca conectados aos produtos da sua solução." },
] as const;
