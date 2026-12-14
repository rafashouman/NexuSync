import { notFound } from "next/navigation";
import { ProductView } from "@/components/streetwear/ProductView";
import { VortexShell } from "@/components/streetwear/VortexShell";
import { getProduct, money, PRODUCTS, productPath, STORE } from "@/components/streetwear/products";
import { nexuSyncMetadata } from "@/lib/site-metadata";

type Props = { params: Promise<{ peca: string }> };

/** As páginas das peças são pré-renderizadas; sem Suspense em volta de `params` (mesmo motivo da Vitrine Pitanga). */
export const instant = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ peca: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const product = getProduct((await params).peca);
  if (!product) return {};
  return nexuSyncMetadata({
    title: `${product.name}, ${money(product.price)} | Demo ${STORE.name}`,
    description: `${product.description} Página de peça da loja de demonstração NexuSync, com sacola e pedido pronto no WhatsApp.`,
    path: productPath(product.slug),
    noindex: true,
  });
}

export default async function PecaPage({ params }: Props) {
  const product = getProduct((await params).peca);
  if (!product) notFound();
  return (
    <VortexShell>
      <ProductView slug={product.slug} />
    </VortexShell>
  );
}
