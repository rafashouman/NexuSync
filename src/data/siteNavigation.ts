type NavLink = readonly [label: string, href: string];
type NavGroup = { title: string; links: readonly NavLink[] };

/** Soluções dropdown: the three commercial presentations of the same platform. */
export const solutionPillars: readonly { pillar: string; links: readonly NavLink[] }[] = [
  { pillar: "Seu comércio online", links: [
    ["Catálogo online", "/solucoes/catalogo-online"],
    ["Cardápio online", "/solucoes/cardapio-online"],
    ["Loja virtual", "/solucoes/loja-virtual"],
  ] },
  { pillar: "Compare e escolha", links: [
    ["Todas as soluções", "/solucoes"],
    ["Vitrine 18 · Até 18 produtos", "/vitrine-18"],
  ] },
];

/** Top-level links after Soluções: Início · Soluções · Plataforma · Apps · Projetos. */
export const primaryLinks: readonly NavLink[] = [
  ["Plataforma", "/plataforma"],
  ["Apps", "/apps"],
  ["Projetos", "/projetos"],
];

export const siteNavigation: readonly NavGroup[] = [
  { title: "Soluções", links: solutionPillars.flatMap((group) => group.links) },
  { title: "Plataforma e apps", links: [
    ["Gestão e módulos", "/plataforma#gestao"], ["Crescimento", "/plataforma#crescimento"],
    ["VisionSync · Atendimento", "/visionsync"], ["ArcSync · Publicações", "/arcsync"],
    ["Aplicativos", "/apps"],
  ] },
  { title: "NexuSync", links: [
    ["Projetos", "/projetos"], ["Demonstrações", "/templates"], ["Quem somos", "/quem-somos"],
    ["Contato e diagnóstico", "/contato"], ["Privacidade", "/privacidade"],
  ] },
];
