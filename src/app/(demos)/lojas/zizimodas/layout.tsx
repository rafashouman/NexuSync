import { CatalogProvider } from "@/components/zizimodas/catalog-context";
import { STORE } from "@/components/zizimodas/catalog";
import { getCatalog } from "@/lib/zizi-catalog";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: `${STORE.name} | ${STORE.motto}`,
  description:
    "Vestidos, saias, croppeds, conjuntos, alfaiataria e presentes: fotos de cada cor, grade de tamanhos, provador por medidas, sacola e pedido pelo WhatsApp.",
  path: STORE.path,
  noindex: true,
});

/** O catálogo cadastrado no painel (com cache) chega aqui e vai para as páginas da loja pelo contexto. */
export default async function ZiziModasLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const products = await getCatalog();
  return <CatalogProvider products={products}>{children}</CatalogProvider>;
}
