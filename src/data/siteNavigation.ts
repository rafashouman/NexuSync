type NavLink = readonly [label: string, href: string];
type NavGroup = { title: string; links: readonly NavLink[] };

export const solutionPillars: readonly { pillar: string; links: readonly NavLink[] }[] = [
  { pillar: "Seu comércio online", links: [
    ["Catálogo online", "/solucoes#catalogo"],
    ["Cardápio online", "/solucoes#cardapio"],
    ["Loja virtual", "/solucoes#loja-virtual"],
  ] },
  { pillar: "Além da vitrine", links: [
    ["Design e divulgação", "/solucoes#complementos"],
    ["Implantação e mensalidade", "/solucoes#planos"],
  ] },
];

export const siteNavigation: readonly NavGroup[] = [
  { title: "Soluções", links: solutionPillars.flatMap((group) => group.links) },
  { title: "Produtos e experiências", links: [
    ["ArcSync · Publicações", "/arcsync"], ["VisionSync · Atendimento", "/visionsync"],
    ["Vitrine 18 · Até 18 produtos", "/vitrine-18"],
    ["Templates e demonstrações", "/templates"], ["Aplicativos", "/apps"],
  ] },
  { title: "NexuSync", links: [
    ["Quem somos", "/quem-somos"], ["Como funciona", "/#metodo"],
    ["Contato e orçamento", "/contato"], ["Privacidade", "/privacidade"],
  ] },
];
