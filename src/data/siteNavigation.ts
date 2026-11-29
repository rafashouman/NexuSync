type NavLink = readonly [label: string, href: string];
type NavGroup = { title: string; links: readonly NavLink[] };

export const solutionPillars: readonly { pillar: string; links: readonly NavLink[] }[] = [
  { pillar: "Seu comércio online", links: [
    ["Catálogo online", "/vitrine-18"],
    ["Cardápio online · demonstração", "/templates/cardapio-lancheria"],
    ["Loja virtual", "/lojas-virtuais"],
  ] },
  { pillar: "Além da vitrine", links: [
    ["Gestão e crescimento", "/#pilares"],
    ["Escolher uma solução", "/#entregaveis"],
  ] },
];

export const siteNavigation: readonly NavGroup[] = [
  { title: "Soluções", links: solutionPillars.flatMap((group) => group.links) },
  { title: "Produtos e experiências", links: [
    ["ArcSync · Publicações", "/arcsync"], ["VisionSync · Atendimento", "/visionsync"],
    ["Templates e demonstrações", "/templates"], ["Aplicativos", "/apps"],
  ] },
  { title: "NexuSync", links: [
    ["Quem somos", "/quem-somos"], ["Como funciona", "/#metodo"],
    ["Contato e orçamento", "/contato"], ["Privacidade", "/privacidade"],
  ] },
];
