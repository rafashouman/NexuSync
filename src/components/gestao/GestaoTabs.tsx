"use client";

import g from "./gestao.module.css";

export type GestaoTab = "pedidos" | "cozinha" | "produtos" | "estoque" | "resultados";
type TabDef = { id: GestaoTab; label: string };

export const GESTAO_TABS: readonly TabDef[] = [
  { id: "pedidos", label: "Pedidos" },
  { id: "estoque", label: "Estoque" },
  { id: "resultados", label: "Resultados" },
];
/** Food service: a cozinha entra logo depois dos pedidos. */
/** Lojas com cadastro de produtos pelo dono. */
export const STORE_TABS: readonly TabDef[] = [GESTAO_TABS[0], { id: "produtos", label: "Produtos" }, ...GESTAO_TABS.slice(1)];
export const FOOD_TABS: readonly TabDef[] = [GESTAO_TABS[0], { id: "cozinha", label: "Cozinha" }, ...GESTAO_TABS.slice(1)];

/** Abas do painel. Painéis sem pedidos (demonstrações de loja) passam só estoque e resultados. */
export function GestaoTabs({ value, onChange, tabs = GESTAO_TABS }: {
  value: GestaoTab;
  onChange: (tab: GestaoTab) => void;
  tabs?: readonly TabDef[];
}) {
  return (
    <div className={g.tabs} role="tablist" aria-label="Módulos do painel">
      {tabs.map((tab) => (
        <button key={tab.id} type="button" role="tab" id={`gestao-tab-${tab.id}`} aria-selected={value === tab.id}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            const i = tabs.findIndex((t) => t.id === value);
            const next = tabs[(i + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
            onChange(next.id);
            document.getElementById(`gestao-tab-${next.id}`)?.focus();
          }}
          tabIndex={value === tab.id ? 0 : -1}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
