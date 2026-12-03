// Rua Acesa: quem fica em cada lote da quadra. Fachadas viradas para +Z, frente em z = 0, da esquerda para a direita.
// A fachada vem dos pacotes do Blender (fach_<segmento>_01); a posição pode vir de ponto_lote_<segmento>.
// Nomes e lojas são fictícios.
import { STREET } from "./cameraKeys";
import { enfileirar } from "./nomes";
import type { ShopSpec } from "./street-kit";

export const GAP = 0.02;

/** Largura das fachadas (para a estimativa antes de carregar). */
export const WIDTH: Record<string, number> = { emporio: 8.7, salao: 5.3, lancheria: 5.3, ferragem: 10, moda: 5.3, voce: 5.3, cafe: 5.3 };

export const SPECS: ShopSpec[] = [
  { id: "emporio", fachada: ["fach_emporio_"], sign: "EMPÓRIO DA CÉLIA", icone: "cesta", signY: 3.05, label: "Empório da Célia", solution: "Catálogo online", href: "/solucoes/catalogo-online" },
  { id: "salao", fachada: ["fach_salao_"], sign: "SALÃO DA RÊ", icone: "tesoura", wallSign: ["let_barber_"], label: "Salão da Rê", solution: "Agenda online", href: "/apps" },
  { id: "lancheria", fachada: ["fach_lancheria_"], sign: "LANCHERIA DO TONHO", icone: "hamburguer", topo: ["fach_lancheria_hamburger_01"], topoScale: 0.45, label: "Lancheria do Tonho", solution: "Cardápio online", href: "/solucoes/cardapio-online" },
  { id: "ferragem", fachada: ["fach_ferragem_"], tom: 0xffe6c4, sign: "FERRAGEM DO MARCOS", icone: "martelo", label: "Ferragem do Marcos", solution: "Catálogo online", href: "/solucoes/catalogo-online" },
  { id: "moda", fachada: ["fach_moda_"], sign: "LU MODAS", icone: "camiseta", label: "Lu Modas", solution: "Loja virtual", href: "/solucoes/loja-virtual" },
  // a do visitante: o mercadinho, com a porta de enrolar do modelo, enquanto não houver fach_voce_
  { id: "voce", fachada: ["fach_voce_", "fach_mercadinho_"], sign: "SEU NEGÓCIO", icone: "loja", porta: -0.55, label: "Seu negócio", solution: "Comece por aqui", href: "/contato?interest=nao-sei&source=hero#orcamento", role: "you" },
  { id: "cafe", fachada: ["fach_cafe_"], sign: "CAFÉ DA PRAÇA", icone: "cafe", label: "Café da Praça", solution: "Cardápio online", href: "/solucoes/cardapio-online", role: "rival" },
];

/** Borda esquerda (x) de cada lote: a estimativa até o kit carregar. */
export const LOTS: (ShopSpec & { left: number; width: number })[] = (() => {
  const widths = SPECS.map((s) => WIDTH[s.id]);
  const lefts = enfileirar(widths, GAP);
  return SPECS.map((s, i) => ({ ...s, left: lefts[i], width: widths[i] }));
})();

/** Solução de cada lote, para acender as lojas do formato escolhido no recibo das soluções. */
export const SOLUTION_OF: Record<string, string> = {
  emporio: "catalogo", ferragem: "catalogo", lancheria: "cardapio", cafe: "cardapio", moda: "loja-virtual",
};

// conferência: as câmeras (cameraKeys.ts) partem destes centros; com outras fachadas, street.ts as move (moverRua)
const center = (id: string) => { const l = LOTS.find((x) => x.id === id)!; return l.left + l.width / 2; };
if (Math.abs(center("voce") - STREET.youX) > 0.3 || Math.abs(center("cafe") - STREET.rivalX) > 0.3) {
  console.warn("[rua] STREET em cameraKeys.ts não bate com o layout:", center("voce").toFixed(2), center("cafe").toFixed(2));
}

export const FRONT = STREET.front;
/** Medidas em z: calçada (0 a meioFio), rua (duas pistas de 5 m), calçada em frente e praça. `piso`: altura do asfalto. */
export const RUA = { frente: STREET.front, meioFio: 3.2, meioFio2: 13.2, praca: 15.9, piso: -0.14 } as const;
