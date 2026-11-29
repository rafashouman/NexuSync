import { notFound } from "next/navigation";
import { getProduct, money, PRODUCTS, productPath, STORE } from "@/components/vitrine/data";
import { PitangaStore } from "@/components/vitrine/PitangaStore";
import { nexuSyncMetadata } from "@/lib/site-metadata";

type Props = { params: Promise<{ peca: string }> };

/** As 18 páginas são pré-renderizadas; sem Suspense em volta de `params` (mesmo motivo de /sites-para). */
export const instant = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ peca: p.id }));
}

export async function generateMetadata({ params }: Props) {
  const product = getProduct((await params).peca);
  if (!product) return {};
  return nexuSyncMetadata({
    title: `${product.name}, ${money(product.price)} | Demo ${STORE.name}`,
    description: `${product.description} Página de peça da demonstração da Vitrine 18 NexuSync, com pedido pronto no WhatsApp.`,
    path: productPath(product.id),
    noindex: true,
  });
}

export default async function PecaPage({ params }: Props) {
  const product = getProduct((await params).peca);
  if (!product) notFound();
  return <PitangaStore productId={product.id} />;
}
