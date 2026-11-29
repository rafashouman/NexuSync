"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { demoOrders, demoStockAdapter, resetDemoStock, type DemoProduct } from "./demo";
import { EstoqueView } from "./EstoqueView";
import { GESTAO_TABS, GestaoTabs, type GestaoTab } from "./GestaoTabs";
import { InsightsOverlay } from "./InsightsView";
import { ResultadosView } from "./ResultadosView";
import g from "./gestao.module.css";

const TABS = GESTAO_TABS.filter((tab) => tab.id !== "pedidos");

/** Painel de demonstração (estoque e resultados) para lojas de exemplo sem login nem banco. */
export function DemoGestao({ store, storeName, products, backHref, unitLabel, style }: {
  store: string;
  storeName: string;
  products: readonly DemoProduct[];
  backHref: string;
  unitLabel?: string;
  style?: React.CSSProperties;
}) {
  const [tab, setTab] = useState<GestaoTab>("estoque");
  const [version, setVersion] = useState(0);
  const [insights, setInsights] = useState(false);
  const adapter = useMemo(() => demoStockAdapter(store, products), [store, products, version]); // eslint-disable-line react-hooks/exhaustive-deps
  // A data só existe no navegador: a página é pré-renderizada sem ela e os pedidos fictícios aparecem depois de montar.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const orders = useMemo(() => (now === null ? [] : demoOrders(store, products, now)), [store, products, now]);

  return (
    <div className={g.demo} style={style}>
      <div className={g.demoHead}>
        <div>
          <p className={g.demoKicker}>{storeName} · painel da loja</p>
          <h1 className={g.demoTitle}>Gestão da loja</h1>
        </div>
        <Link href={backHref} className={g.ghost}>Voltar para a loja</Link>
      </div>
      <p className={g.demoNote} role="note">
        <b>Demonstração.</b> Pedidos e saldos são fictícios. O que você registrar no estoque fica só neste navegador.{" "}
        <button type="button" className={g.linkButton} onClick={() => { resetDemoStock(store); setVersion((v) => v + 1); }}>Recomeçar o estoque</button>
      </p>
      <GestaoTabs value={tab} onChange={setTab} tabs={TABS} />
      {tab === "estoque" && <EstoqueView key={version} products={products} adapter={adapter} unitLabel={unitLabel} syncsOrders={false} />}
      {tab === "resultados" && now !== null && <ResultadosView orders={orders} source="Pedidos fictícios de demonstração, gerados para mostrar como os resultados aparecem." now={now} onOpenInsights={() => setInsights(true)} />}
      {insights && now !== null && (
        <InsightsOverlay orders={orders} products={products} storeName={storeName} now={now} demo stockAdapter={adapter} onClose={() => setInsights(false)}
          source="Pedidos fictícios de demonstração. Os números mudam conforme os pedidos reais da sua loja." />
      )}
    </div>
  );
}
