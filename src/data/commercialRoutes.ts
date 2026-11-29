export const COMMERCE_PATH = "/solucoes";
export const PLATFORM_PATH = "/plataforma";
export const PROJECTS_PATH = "/projetos";

/** One route per solution, so ads and searches land on the exact product. They share one template. */
export const SOLUTION_PATHS = {
  catalogo: "/solucoes/catalogo-online",
  cardapio: "/solucoes/cardapio-online",
  "loja-virtual": "/solucoes/loja-virtual",
} as const;

/** Keep old campaigns and bookmarked service URLs pointing at the new structure. */
export const commercialRedirects = [
  { source: "/lojas-virtuais", destination: SOLUTION_PATHS["loja-virtual"] },
  { source: "/criacao-de-sites", destination: COMMERCE_PATH },
  { source: "/design", destination: `${PLATFORM_PATH}#crescimento` },
  { source: "/marketing", destination: `${PLATFORM_PATH}#crescimento` },
  { source: "/redes-sociais", destination: "/arcsync" },
  { source: "/seo-para-negocios-locais", destination: `${PLATFORM_PATH}#crescimento` },
  { source: "/sites-para/pizzarias", destination: SOLUTION_PATHS.cardapio },
  { source: "/sites-para/pet-shops", destination: SOLUTION_PATHS.catalogo },
  ...["dentistas", "eletricistas", "advogados", "barbearias"].map((segment) => ({
    source: `/sites-para/${segment}`, destination: COMMERCE_PATH,
  })),
] as const;
