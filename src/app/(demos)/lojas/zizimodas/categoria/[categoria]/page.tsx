import { notFound } from "next/navigation";
import { CategoryView } from "@/components/zizimodas/Storefront";
import { CATEGORIES, STORE, categoryPath, isCategory } from "@/components/zizimodas/catalog";
import { nexuSyncMetadata } from "@/lib/site-metadata";

type Props = { params: Promise<{ categoria: string }> };

/** As categorias são fixas e pré-renderizadas; sem Suspense em volta de `params`. */
export const instant = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { categoria } = await params;
  const info = CATEGORIES.find((c) => c.slug === categoria);
  if (!info) return {};
  return nexuSyncMetadata({
    title: `${info.label} | ${STORE.name}`,
    description: `${info.label} da ${STORE.name}: ${info.blurb.toLowerCase()}. Escolha a cor e o tamanho e mande o pedido pelo WhatsApp.`,
    path: categoryPath(info.slug),
    noindex: true,
  });
}

export default async function CategoriaPage({ params }: Props) {
  const { categoria } = await params;
  if (!isCategory(categoria)) notFound();
  return <CategoryView category={categoria} />;
}
