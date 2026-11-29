"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowIcon } from "./icons";
import { proposalHref } from "./content";
import s from "./rua.module.css";

const solutions = [
  { name: "Catálogo", interest: "catalogo-online", idealFor: "Lojas e ferragens", goal: "Receber orçamentos", items: ["Produtos e categorias", "Fotos e informações", "Lista de orçamento", "Contato pelo WhatsApp"], href: "/templates/ferragem-total" },
  { name: "Cardápio", interest: "cardapio-online", idealFor: "Lancherias e delivery", goal: "Receber pedidos", items: ["Cardápio com fotos", "Categorias e adicionais", "Montagem do pedido", "Envio pelo WhatsApp"], href: "/templates/cardapio-lancheria" },
  { name: "Loja virtual", interest: "loja-virtual", idealFor: "Venda pela internet", goal: "Vender online", items: ["Vitrine com sua marca", "Categorias e produtos", "Carrinho e checkout", "Pagamento e entrega conforme escopo"], href: "/lojas-virtuais" },
] as const;

export function PlanReceipt() {
  const [active, setActive] = useState(0);
  const solution = solutions[active];

  return (
    <>
      <div className={s.planTabs} role="group" aria-label="Escolha uma solução">
        {solutions.map((option, i) => (
          <button key={option.name} type="button" aria-pressed={i === active}
            className={s.planTab} onClick={() => setActive(i)}>
            <span className={s.planTabName}>{option.name}</span>
            <b>{option.goal}</b>
            <span className={s.planTabFor}>{option.idealFor}</span>
          </button>
        ))}
      </div>
      <div className={s.rcwrap}>
        <div className={s.receipt} id="rua-receipt" aria-live="polite">
          <div className={s.rcHead}>
            <b>NEXUSYNC · SUA VITRINE</b>
            <span>{solution.name}</span>
            <span>{solution.idealFor}</span>
          </div>
          <ol className={s.rcItems} key={solution.name}>
            {solution.items.map((item, i) => (
              <li key={item} className={s.rcLine} data-rua-line="" data-ink="false" style={{ "--i": i } as React.CSSProperties}>
                <span className={s.t}>{item}</span><span className={s.dots} /><span className={s.v}>no escopo</span>
              </li>
            ))}
          </ol>
          <div className={s.rcTot}>
            <div className={s.pay}><span>Investimento</span><span>Sob proposta</span></div>
          </div>
          <p className={s.rcNote}>Recursos, implantação e manutenção definidos na proposta.</p>
          <div className={s.barcode} aria-hidden="true" />
          <p className={s.rcFoot}>sua marca. seu espaço. seu negócio.</p>
        </div>
      </div>
      <div className={s.ctas}>
        <Link className={`${s.btn} ${s.btnAmber}`} href={proposalHref("sites", solution.interest)}>
          <span>Quero essa solução</span>
          <em aria-hidden="true"><ArrowIcon /></em>
        </Link>
        <Link href={solution.href} className={s.floorLink}>Conhecer a solução →</Link>
      </div>
    </>
  );
}
