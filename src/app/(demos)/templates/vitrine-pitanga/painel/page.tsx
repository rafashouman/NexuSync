import { DemoGestao } from "@/components/gestao/DemoGestao";
import type { DemoProduct } from "@/components/gestao/demo";
import { CATEGORIES, PRODUCTS, STORE } from "@/components/vitrine/data";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: `Painel da loja | Demonstração ${STORE.name}`,
  description: "Estoque e resultados de uma vitrine de bolsas e acessórios, em modo demonstração com dados fictícios.",
  path: `${STORE.path}/painel`,
  noindex: true,
});

const groupName = new Map<string, string>(CATEGORIES.map((category) => [category.id, category.label]));
const products: DemoProduct[] = PRODUCTS.map((product) => ({
  key: product.id, name: product.name, group: groupName.get(product.category) ?? product.category, price: product.price,
}));

export default function Page() {
  return (
    <div style={{ minHeight: "100vh", background: "#f7efe6", color: "#26201d" }}>
      <DemoGestao store="vitrine-pitanga" storeName={STORE.name} products={products} backHref={STORE.path}
        style={{ "--gestao-accent": "#d9442b" } as React.CSSProperties} />
    </div>
  );
}
