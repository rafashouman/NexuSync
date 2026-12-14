import { notFound } from "next/navigation";
import { ProductView } from "@/components/zizimodas/ProductView";
import { STORE, coverOf, isVector, priceLabel, productPath } from "@/components/zizimodas/catalog";
import { getCatalog, getCatalogProduct } from "@/lib/zizi-catalog";
import { nexuSyncMetadata } from "@/lib/site-metadata";

type Props = { params: Promise<{ produto: string }> };

/** As páginas das peças são pré-renderizadas; sem Suspense em volta de `params` (mesmo motivo da Estilo Fazendense). */
export const instant = false;

/** Peças cadastradas depois do deploy são geradas na primeira visita. */
export async function generateStaticParams() {
  return (await getCatalog()).map((p) => ({ produto: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const product = await getCatalogProduct((await params).produto);
  if (!product) return {};
  const cover = coverOf(product);
  return nexuSyncMetadata({
    title: `${product.name}, ${priceLabel(product.price)} | ${STORE.name}`,
    description: `${product.description} Escolha a cor e o tamanho e mande o pedido pelo WhatsApp.`,
    path: productPath(product.slug),
    // Redes sociais não mostram SVG: as artes de teste ficam com a imagem padrão; foto de verdade vira a prévia.
    ...(cover && !isVector(cover) ? { image: cover } : {}),
    noindex: true,
  });
}

export default async function ProdutoPage({ params }: Props) {
  const product = await getCatalogProduct((await params).produto);
  if (!product) notFound();
  return <ProductView product={product} />;
}
