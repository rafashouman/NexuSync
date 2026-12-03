"use client";
/* eslint-disable @next/next/no-img-element -- miniaturas decorativas dentro do celular, algumas de banco de imagens externo */

import { useEffect, useRef, useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics";
import st from "./story.module.css";

export type StoryKind = "catalogo" | "cardapio" | "loja-virtual";
type Moment = readonly [tag: string, title: string, text: string];

/**
 * História de cada solução: os quatro momentos rolam à esquerda e um celular à direita mostra a cena do momento.
 * Cada produto tem cenas próprias (busca e orçamento, fome e pedido, carrinho e entrega). Sem 3D: leve no celular.
 */
export function SolutionStory({ kind, moments, title }: { kind: StoryKind; moments: readonly Moment[]; title: string }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const vista = useRef(false);

  useEffect(() => {
    if (active !== moments.length - 1 || vista.current) return;
    vista.current = true;
    trackAnalyticsEvent({ eventName: "solucao_historia_vista", solucao: kind });
  }, [active, kind, moments.length]);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.i));
      }
    }, { rootMargin: "-45% 0px -45% 0px" });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className={st.story} data-kind={kind} aria-label={title}>
      <ol className={st.moments}>
        {moments.map(([tag, heading, text], i) => (
          <li key={tag} ref={(el) => { refs.current[i] = el; }} data-i={i} data-on={active === i} className={st.moment}>
            <p className={st.tag}><span>0{i + 1}</span>{tag}</p>
            <h2 className={st.mTitle}>{heading}</h2>
            <p className={st.mText}>{text}</p>
            {/* No celular, cada momento leva a própria cena logo abaixo do texto. */}
            <div className={st.inlinePhone} aria-hidden="true"><Phone kind={kind} step={i} key={active === i ? "on" : "off"} /></div>
          </li>
        ))}
      </ol>
      <div className={st.stage} aria-hidden="true">
        <Phone kind={kind} step={active} />
        <ol className={st.dots}>{moments.map(([tag], i) => <li key={tag} data-on={active === i} />)}</ol>
      </div>
    </section>
  );
}

/** Só o celular, para o topo da página, tocando a primeira cena. */
export function HeroPhone({ kind }: { kind: StoryKind }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setStep((n) => (n + 1) % 4), 4200);
    return () => window.clearInterval(timer);
  }, []);
  return <div className={st.heroPhone} aria-hidden="true" data-kind={kind}><Phone kind={kind} step={step} /></div>;
}

function Phone({ kind, step }: { kind: StoryKind; step: number }) {
  const scenes = SCENES[kind];
  const Scene = scenes[step] ?? scenes[0];
  return (
    <div className={st.phone}>
      <div className={st.notch} />
      <div className={st.screen} key={`${kind}-${step}`}><Scene /></div>
    </div>
  );
}

// ---------- catálogo (ferragem): da pergunta ao orçamento ----------
const FERRAGEM = [
  ["Trena 5 m com trava", "/images/ferragem/trena-5m.webp", "19,90"],
  ["Kit parafusos e buchas 200", "/images/ferragem/kit-parafusos-buchas-200.webp", "24,90"],
  ["Furadeira de impacto 650 W", "/images/ferragem/furadeira-impacto-650w.webp", "229,90"],
  ["Nível de alumínio 40 cm", "/images/ferragem/nivel-aluminio-40cm.webp", "39,90"],
] as const;

function CatSearch() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Buscar</p>
      <div className={st.search}><span className={st.typing}>parafuso e bucha 8 mm</span></div>
      <div className={st.results}>
        <div className={st.resultTop}><b>Total Lar · catálogo</b><span>Kit parafusos e buchas · R$ 24,90 · em estoque</span></div>
        <div className={st.result}><b>Outra loja</b><span>Chame no WhatsApp para saber o preço</span></div>
        <div className={st.result}><b>Mais uma loja</b><span>Página sem produtos</span></div>
      </div>
    </div>
  );
}
function CatProduct() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Total Lar</p>
      <img className={st.photo} src={FERRAGEM[0][1]} alt="" />
      <b className={st.pName}>{FERRAGEM[0][0]}</b>
      <p className={st.pPrice}>R$ {FERRAGEM[0][2]} <small>à vista</small></p>
      <dl className={st.specs}>
        {[["Comprimento", "5 m"], ["Largura da fita", "19 mm"], ["Trava", "Sim, com cinta"], ["Marca", "B-Max"]].map(([k, v], i) => (
          <div key={k} style={{ "--i": i } as React.CSSProperties}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}
function CatList() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Minha lista <span className={st.badge}>6</span></p>
      <ul className={st.list}>
        {FERRAGEM.map(([name, src, price], i) => (
          <li key={name} style={{ "--i": i } as React.CSSProperties}><img src={src} alt="" /><span>{name}</span><b>R$ {price}</b></li>
        ))}
      </ul>
      <p className={st.cta}>Pedir orçamento no WhatsApp</p>
    </div>
  );
}
function CatInbox() {
  return (
    <div className={`${st.sc} ${st.chat}`}>
      <p className={st.chatBar}>Cliente · via catálogo</p>
      <div className={st.bubble}>
        <b>Pedido de orçamento</b>
        {FERRAGEM.map(([name]) => <span key={name}>1× {name}</span>)}
        <span>+ 2 itens</span>
        <small>Total à vista: R$ 314,60</small>
      </div>
      <div className={st.reply}>Tudo em estoque. Separo para hoje? ✓✓</div>
    </div>
  );
}

// ---------- cardápio (lancheria): da fome ao pedido ----------
const LANCHES = [
  ["X-salada", "/images/lanchonete/x-salada.jpg", "18,00"],
  ["Batata frita", "/images/lanchonete/batata-frita.jpg", "16,00"],
  ["Cachorro-quente", "/images/lanchonete/cachorro-quente.jpg", "14,00"],
  ["Pastel de carne", "/images/lanchonete/pastel-carne.jpg", "9,00"],
] as const;

function MenuHungry() {
  return (
    <div className={`${st.sc} ${st.lock}`}>
      <p className={st.clock}>19:47</p>
      <p className={st.date}>sexta-feira</p>
      <div className={st.notif}><b>Lanches da Restinga</b><span>Cardápio do dia no link. Pede aqui que sai rapidinho.</span></div>
    </div>
  );
}
function MenuBrowse() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Lanches da Restinga</p>
      <div className={st.chips}><span data-on>Sanduíches</span><span>Porções</span><span>Pastéis</span><span>Bebidas</span></div>
      <div className={st.menuGrid}>
        {LANCHES.map(([name, src, price], i) => (
          <div key={name} className={st.menuCard} style={{ "--i": i } as React.CSSProperties}><img src={src} alt="" /><b>{name}</b><span>R$ {price}</span></div>
        ))}
      </div>
    </div>
  );
}
function MenuCustom() {
  return (
    <div className={st.sc}>
      <img className={st.photo} src={LANCHES[0][1]} alt="" />
      <b className={st.pName}>X-salada</b>
      <div className={st.addons}>
        {[["Bacon", "+ R$ 5,00"], ["Cheddar", "+ R$ 4,00"], ["Ovo", "+ R$ 3,00"]].map(([name, price], i) => (
          <span key={name} style={{ "--i": i } as React.CSSProperties} data-pick={i < 2 || undefined}>{name}<small>{price}</small></span>
        ))}
      </div>
      <p className={st.note}>Obs.: sem cebola</p>
      <p className={st.cta}><span className={st.swap}><em>Adicionar · R$ 18,00</em><em>Adicionar · R$ 27,00</em></span></p>
    </div>
  );
}
function MenuKitchen() {
  return (
    <div className={`${st.sc} ${st.kitchen}`}>
      <p className={st.appBar}>Cozinha · novo pedido</p>
      <div className={st.receipt}>
        <b>#1043 · Entrega</b>
        <span>1× X-salada</span><small>+ Bacon · + Cheddar · sem cebola</small>
        <span>1× Batata frita</span>
        <span>1× Refri lata</span>
        <i />
        <b>Total R$ 49,00 · Pix</b>
      </div>
    </div>
  );
}

// ---------- loja virtual (moda): da vitrine à entrega ----------
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=360&q=70`;
const ROUPAS = [
  ["Camiseta básica", img("photo-1521572267360-ee0c2909d518"), "169,90"],
  ["Camiseta estonada", img("photo-1583743814966-8936f5b7be1a"), "189,90"],
  ["Manga longa", img("photo-1618354691373-d851c5c3a990"), "219,90"],
  ["Moletom", img("photo-1503342217505-b0a15ec3261c"), "259,90"],
] as const;

function ShopGrid() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Vortex Atelier <span className={st.bag}>0</span></p>
      <p className={st.kicker}>Coleção de inverno</p>
      <div className={st.menuGrid}>
        {ROUPAS.map(([name, src, price], i) => (
          <div key={name} className={st.menuCard} style={{ "--i": i } as React.CSSProperties}><img src={src} alt="" /><b>{name}</b><span>R$ {price}</span></div>
        ))}
      </div>
    </div>
  );
}
function ShopPick() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Vortex Atelier <span className={`${st.bag} ${st.bagPop}`}>1</span></p>
      <img className={`${st.photo} ${st.fly}`} src={ROUPAS[0][1]} alt="" />
      <b className={st.pName}>{ROUPAS[0][0]}</b>
      <div className={st.sizes}>{["P", "M", "G", "GG"].map((size) => <span key={size} data-pick={size === "M" || undefined}>{size}</span>)}</div>
      <p className={st.cta}>Adicionar ao carrinho</p>
    </div>
  );
}
function ShopPay() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Pagamento</p>
      <div className={st.qr}>{Array.from({ length: 49 }, (_, i) => <i key={i} data-on={(i * 7 + (i % 5)) % 3 === 0 || undefined} style={{ "--i": i } as React.CSSProperties} />)}</div>
      <p className={st.pPrice}>R$ 169,90 <small>no Pix</small></p>
      <p className={st.paid}><span>✓</span> Pagamento aprovado</p>
    </div>
  );
}
function ShopShip() {
  return (
    <div className={st.sc}>
      <p className={st.appBar}>Pedido #2081</p>
      <div className={st.box}><i className={st.label} /></div>
      <ol className={st.track}>
        {["Separado", "Postado", "A caminho", "Entregue"].map((step, i) => <li key={step} style={{ "--i": i } as React.CSSProperties}>{step}</li>)}
      </ol>
    </div>
  );
}

const SCENES: Record<StoryKind, readonly (() => React.ReactElement)[]> = {
  catalogo: [CatSearch, CatProduct, CatList, CatInbox],
  cardapio: [MenuHungry, MenuBrowse, MenuCustom, MenuKitchen],
  "loja-virtual": [ShopGrid, ShopPick, ShopPay, ShopShip],
};
