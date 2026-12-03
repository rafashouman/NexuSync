/** As lojas da Rua Acesa. Donos, lojas e falas são fictícios: servem para o visitante se reconhecer na história. */
export type RuaShop = {
  id: "emporio" | "salao" | "lancheria" | "ferragem" | "moda" | "cafe" | "voce";
  loja: string;
  dono: string;
  dor: string;
  solucao: string;
  frase: string;
  href: string;
  cta: string;
};

/** Na ordem em que aparecem na rua, da esquerda para a direita. */
export const ruaShops: readonly RuaShop[] = [
  { id: "emporio", loja: "Empório da Célia", dono: "Dona Célia", dor: "Manda foto de tudo pelo WhatsApp.", solucao: "Catálogo online", frase: "Pare de mandar fotos. Envie sua vitrine.", href: "/solucoes/catalogo-online", cta: "Quero meu catálogo online" },
  { id: "salao", loja: "Salão da Rê", dono: "Rê", dor: "Agenda no caderno e recado perdido.", solucao: "Agenda online", frase: "O controle do seu negócio, em suas mãos.", href: "/apps", cta: "Ver como funciona" },
  { id: "lancheria", loja: "Lancheria do Tonho", dono: "Seu Tonho", dor: "Responde “tem X-salada?” a noite toda.", solucao: "Cardápio online", frase: "Menos perguntas. Mais pedidos.", href: "/solucoes/cardapio-online", cta: "Quero meu cardápio online" },
  { id: "ferragem", loja: "Ferragem do Marcos", dono: "Marcos", dor: "O cliente quer medida e preço antes de vir.", solucao: "Catálogo online", frase: "Da pergunta ao orçamento.", href: "/solucoes/catalogo-online", cta: "Quero meu catálogo online" },
  { id: "moda", loja: "Lu Modas", dono: "Lu", dor: "A loja fecha às 19h. O Instagram, não.", solucao: "Loja virtual", frase: "Sua loja não precisa fechar quando você fecha.", href: "/solucoes/loja-virtual", cta: "Quero minha loja virtual" },
  { id: "voce", loja: "Seu negócio", dono: "Você", dor: "Ninguém me encontra.", solucao: "Diagnóstico", frase: "Vamos acender seu negócio?", href: "/contato?interest=nao-sei&source=hero#orcamento", cta: "Quero meu negócio online" },
  { id: "cafe", loja: "Café da Praça", dono: "O concorrente", dor: "Já tem a vitrine acesa.", solucao: "Cardápio online", frase: "Da fome ao pedido.", href: "/solucoes/cardapio-online", cta: "Quero meu cardápio online" },
];

export const ruaShop = (id: string) => ruaShops.find((s) => s.id === id);

/** As seis fachadas do "Acenda a Rua": o café já começa aceso; a do visitante é a sétima. */
export const RUA_LIT_AT_START = ["cafe"] as const;
export const ruaGame = ruaShops.filter((s) => s.id !== "voce");
