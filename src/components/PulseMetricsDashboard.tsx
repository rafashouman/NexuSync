"use client";

import { useEffect, useMemo, useState } from "react";
import { demoOrders, type DemoProduct } from "@/components/gestao/demo";
import { InsightsView } from "@/components/gestao/InsightsView";
import { CATEGORIES, ITEMS, STORE } from "@/components/lanchonete/menu-data";

/**
 * PulseMetrics: a demonstração do NexuSync Insights. Mesma tela que a loja vê no painel,
 * alimentada por pedidos fictícios de uma lanchonete de exemplo (o cardápio da demo Lanches da Restinga).
 * Antes era um painel de anúncios com números inventados; agora todo número sai dos pedidos gerados.
 */
const categoryName = new Map(CATEGORIES.map((category) => [category.slug, category.name]));
const products: DemoProduct[] = ITEMS.map((item) => ({
  key: item.slug, name: item.name, group: categoryName.get(item.category) ?? item.category, price: item.price,
}));

export default function PulseMetricsDashboard() {
  // Os pedidos dependem da data: só são gerados no navegador, depois de montar.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const orders = useMemo(() => (now === null ? [] : demoOrders("pulsemetrics", products, now)), [now]);

  if (now === null) return <div style={{ minHeight: 640, borderRadius: 20, background: "#050a16" }} aria-busy="true" />;
  return (
    <InsightsView orders={orders} products={products} storeName={STORE.name} now={now} demo
      source="Pedidos fictícios de uma lanchonete de exemplo. Na sua loja, os números saem dos pedidos reais do painel." />
  );
}
