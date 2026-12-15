import { CatalogProvider } from "@/components/estilofazendense/catalog-context";
import { getCatalog } from "@/lib/estilo-catalog";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: "Estilo Fazendense | Móveis pronta entrega em Fazenda Rio Grande",
  description:
    "Cozinhas completas, armários e balcões pronta entrega em Fazenda Rio Grande e região de Curitiba: fotos, cores e medidas de cada móvel, carrinho e pedido pelo WhatsApp.",
  path: "/lojas/estilofazendense",
  image: "/images/estilofazendense/produtos/cozinha-2-79-freijo.webp",
  noindex: true,
});

/** O catálogo cadastrado no painel (com cache) chega aqui e vai para as páginas da loja pelo contexto. */
export default async function EstiloFazendenseLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const products = await getCatalog();
  return <CatalogProvider products={products}>{children}</CatalogProvider>;
}
