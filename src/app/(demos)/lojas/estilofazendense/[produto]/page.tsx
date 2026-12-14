import { notFound } from "next/navigation";
import { EstiloShell } from "@/components/estilofazendense/EstiloShell";
import { ProductView } from "@/components/estilofazendense/ProductView";
import { STORE, coverOf, priceLabel, productPath } from "@/components/estilofazendense/catalog";
import { getCatalog, getCatalogProduct } from "@/lib/estilo-catalog";
import { nexuSyncMetadata } from "@/lib/site-metadata";

type Props = { params: Promise<{ produto: string }> };

/** As páginas dos móveis são pré-renderizadas; sem Suspense em volta de `params` (mesmo motivo da Total Lar e da Vortex). */
export const instant = false;

/** Móveis cadastrados depois do deploy são gerados na primeira visita. */
export async function generateStaticParams() {
  return (await getCatalog()).map((p) => ({ produto: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const product = await getCatalogProduct((await params).produto);
  if (!product) return {};
  return nexuSyncMetadata({
    title: `${product.name}, ${priceLabel(product.price)} | ${STORE.name}`,
    description: `${product.description} Escolha a cor, ponha no carrinho e mande o pedido pelo WhatsApp.`,
    path: productPath(product.slug),
    image: coverOf(product),
    noindex: true,
  });
}

export default async function ProdutoPage({ params }: Props) {
  const product = await getCatalogProduct((await params).produto);
  if (!product) notFound();
  return (
    <EstiloShell>
      <ProductView slug={product.slug} />
    </EstiloShell>
  );
}
