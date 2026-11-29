export const COMMERCE_PATH = "/solucoes";

/** Keep old campaigns and bookmarked service URLs pointing at the unified offer. */
export const commercialRedirects = [
  { source: "/lojas-virtuais", destination: COMMERCE_PATH },
  { source: "/criacao-de-sites", destination: COMMERCE_PATH },
  { source: "/design", destination: `${COMMERCE_PATH}#complementos` },
  { source: "/marketing", destination: `${COMMERCE_PATH}#complementos` },
  { source: "/redes-sociais", destination: `${COMMERCE_PATH}#complementos` },
  { source: "/seo-para-negocios-locais", destination: `${COMMERCE_PATH}#complementos` },
  { source: "/sites-para/pizzarias", destination: `${COMMERCE_PATH}#cardapio` },
  { source: "/sites-para/pet-shops", destination: `${COMMERCE_PATH}#catalogo` },
  ...["dentistas", "eletricistas", "advogados", "barbearias"].map((segment) => ({
    source: `/sites-para/${segment}`, destination: `${COMMERCE_PATH}#complementos`,
  })),
] as const;
