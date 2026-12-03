"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowIcon } from "./icons";
import { commerceSolutions as solutions } from "@/data/commerceSolutions";
import { proposalHref } from "./content";
import { FOCUS_EVENT } from "./events";
import s from "./rua.module.css";

export function PlanReceipt() {
  const [active, setActive] = useState(0);
  const solution = solutions[active];
  // a rua acende as lojas do formato escolhido (catálogo: empório e ferragem; cardápio: lancheria e café; loja: moda)
  useEffect(() => {
    // também fica no <html>, para a cena que carregar depois saber a escolha atual
    document.documentElement.dataset.ruaFocus = solution.id;
    window.dispatchEvent(new CustomEvent(FOCUS_EVENT, { detail: solution.id }));
  }, [solution.id]);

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
