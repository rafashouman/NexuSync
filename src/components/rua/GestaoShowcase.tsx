"use client";

import { useEffect, useRef, useState } from "react";
import s from "./rua.module.css";

const MODULES = [
  { id: "produtos", title: "Seus produtos", text: "Troque preço, foto e categoria. A loja atualiza na hora." },
  { id: "pedidos", title: "Seus pedidos", text: "Cada pedido chega organizado, com o passo seguinte a um toque." },
  { id: "estoque", title: "Seu estoque", text: "Entradas, saídas e o aviso de repor antes de faltar." },
  { id: "resultados", title: "Seus resultados", text: "Mês a mês, dia mais forte e o que vende junto." },
] as const;

const CYCLE_MS = 5200;

/** Capítulo "gestão": os quatro módulos controlam um painel ilustrativo, cada um com sua cena. */
export function GestaoShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  // Troca sozinho enquanto está na tela; para quando a pessoa interage ou prefere menos movimento.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    const timer = window.setInterval(() => {
      if (!visible || document.hidden) return;
      setActive((i) => (i + 1) % MODULES.length);
      setRun((n) => n + 1);
    }, CYCLE_MS);
    return () => { window.clearInterval(timer); io.disconnect(); };
  }, [paused]);

  const pick = (i: number) => { setActive(i); setRun((n) => n + 1); setPaused(true); };

  return (
    <div className={s.showcase} ref={root}>
      <div className={s.modTabs} role="tablist" aria-label="Módulos de gestão">
        {MODULES.map((module, i) => (
          <button key={module.id} type="button" role="tab" id={`mod-${module.id}`} aria-selected={active === i} aria-controls="mod-panel"
            className={s.modTab} onClick={() => pick(i)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              event.preventDefault();
              const next = (i + (event.key === "ArrowDown" ? 1 : MODULES.length - 1)) % MODULES.length;
              pick(next);
              document.getElementById(`mod-${MODULES[next].id}`)?.focus();
            }}
            tabIndex={active === i ? 0 : -1}>
            <span className={s.modN}>0{i + 1}</span>
            <span><b>{module.title}</b>{module.text}</span>
            {active === i && !paused && <i className={s.modTimer} key={run} style={{ animationDuration: `${CYCLE_MS}ms` }} aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div className={s.device} id="mod-panel" role="tabpanel" aria-labelledby={`mod-${MODULES[active].id}`}
        onMouseEnter={() => setPaused(true)} onFocus={() => setPaused(true)}>
        <div className={s.deviceBar} aria-hidden="true">
          <i /><i /><i />
          <span>painel.sualoja.com.br</span>
        </div>
        <div className={s.deviceNav} aria-hidden="true">
          {MODULES.map((module, i) => <span key={module.id} data-on={active === i}>{module.title.replace("Seus ", "").replace("Seu ", "")}</span>)}
        </div>
        <div className={s.deviceBody} key={`${active}-${run}`} data-scene={MODULES[active].id}>
          {active === 0 && <SceneProdutos />}
          {active === 1 && <ScenePedidos />}
          {active === 2 && <SceneEstoque />}
          {active === 3 && <SceneResultados />}
        </div>
        <p className={s.deviceNote}>Ilustração do painel da plataforma</p>
      </div>
    </div>
  );
}

function SceneProdutos() {
  return (
    <div className={s.scProd} role="img" aria-label="Lista de produtos: o preço da furadeira muda de 249,90 para 229,90 e a loja é atualizada">
      {[["Martelo de unha 27 mm", "44,90"], ["Furadeira de impacto 650 W", null], ["Trena 5 m com trava", "19,90"]].map(([name, price], i) => (
        <div key={name} className={s.prodRow} data-edit={price === null || undefined} style={{ "--i": i } as React.CSSProperties}>
          <span className={s.prodThumb} />
          <b>{name}</b>
          {price ? <span className={s.prodPrice}>R$ {price}</span> : (
            <span className={s.prodPriceEdit}><s>R$ 249,90</s><em>R$ 229,90</em></span>
          )}
        </div>
      ))}
      <p className={s.toast}>✓ Salvo. Já está na loja.</p>
    </div>
  );
}

function ScenePedidos() {
  return (
    <div className={s.scPed} role="img" aria-label="Pedidos chegando: um novo pedido entra no topo e os anteriores avançam de etapa">
      <div className={s.pedNew}><b>#1043</b><span>2 X-salada · 1 refri</span><em>Novo</em></div>
      <div className={s.pedRow}><b>#1042</b><span>Lista: 6 itens · orçamento</span><em className={s.pedStep}><span>Novo</span><span>Em preparo</span></em></div>
      <div className={s.pedRow}><b>#1041</b><span>1 camiseta M · entrega</span><em className={s.pedStep}><span>Em preparo</span><span>Saiu</span></em></div>
    </div>
  );
}

function SceneEstoque() {
  const items = [["Parafuso 6 mm", 0.78, 0.66], ["Pão brioche", 0.42, 0.12], ["Camiseta M", 0.56, 0.5]] as const;
  return (
    <div className={s.scEst} role="img" aria-label="Estoque: o pão brioche cai abaixo do mínimo e aparece o aviso de repor">
      {items.map(([name, from, to], i) => (
        <div key={name} className={s.estRow} data-low={to < 0.2 || undefined}>
          <span>{name}</span>
          <i style={{ "--from": from, "--to": to, "--i": i } as React.CSSProperties}><b className={s.estMin} /></i>
        </div>
      ))}
      <p className={s.alert}>Repor: Pão brioche · 4 un. em estoque</p>
    </div>
  );
}

function SceneResultados() {
  const bars = [0.42, 0.55, 0.48, 0.66, 0.72, 0.9];
  return (
    <div className={s.scRes} role="img" aria-label="Resultados: barras do faturamento mês a mês crescendo e o dia mais forte em destaque">
      <div className={s.resKpis}><span>Dia mais forte<b>Sexta</b></span><span>Pico<b>19h</b></span><span>Vendem juntos<b>X-salada + refri</b></span></div>
      <div className={s.resBars}>
        {bars.map((h, i) => <i key={i} style={{ "--h": h, "--i": i } as React.CSSProperties} data-last={i === bars.length - 1 || undefined} />)}
      </div>
    </div>
  );
}
