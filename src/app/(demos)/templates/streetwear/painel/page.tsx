import { DemoGestao } from "@/components/gestao/DemoGestao";
import type { DemoProduct } from "@/components/gestao/demo";
import { PRODUCTS } from "@/components/streetwear/products";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: "Painel da loja | Demonstração Vortex Atelier",
  description: "Estoque e resultados de uma loja virtual de moda, em modo demonstração com dados fictícios.",
  path: "/templates/streetwear/painel",
  noindex: true,
});

const GROUPS: Record<string, string> = { "heavy-tees": "Camisetas", "acid-wash": "Estonadas", longsleeve: "Manga longa", accessories: "Acessórios" };
const products: DemoProduct[] = PRODUCTS.map((product) => ({
  key: product.code, name: product.name, group: GROUPS[product.category] ?? product.category, price: Math.round(product.price * 100),
}));

export default function Page() {
  return (
    <main id="conteudo" style={{ minHeight: "100vh", background: "#F2F0E8", color: "#18181b" }}>
      <DemoGestao store="streetwear" storeName="Vortex Atelier" products={products} backHref="/templates/streetwear"
        style={{ "--gestao-accent": "#2563eb" } as React.CSSProperties} />
    </main>
  );
}
