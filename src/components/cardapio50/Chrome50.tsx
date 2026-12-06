import Image from "next/image";
import Link from "next/link";
import { ArrowDown, MessageCircle, Store } from "lucide-react";
import s from "@/components/lanchonete/lanchonete.module.css";
import { CATEGORIES, STORE } from "./menu50";
import c from "./cardapio50.module.css";

/** Faixa que separa a demonstração da lanchonete. */
export function DemoBar50() {
  return (
    <div className={s.demoBar}>
      <p className={s.wrap}>
        <span>Demonstração NexuSync do Cardápio 50.</span>
        <Link href="/templates">Ver outros modelos</Link>
      </p>
    </div>
  );
}

/** Topo com o logo da casa, o nome e o atalho para o cardápio. */
export function Header50() {
  const marquee = CATEGORIES.map((category) => category.short);
  return (
    <>
      <header className={`${s.header} ${c.header}`}>
        <div className={s.glow} aria-hidden="true" />
        <div className={`${s.wrap} ${s.heroGrid} ${c.heroGrid}`}>
          <div className={s.heroText}>
            <p className={s.open}><span aria-hidden="true" />Aberto para pedidos</p>
            <h1 className={s.brand}>
              {STORE.name.split(" ").map((word, index) => (
                <span key={`${word}-${index}`} className={s.brandWord} style={{ "--d": `${index * 0.18}s` } as React.CSSProperties}>
                  {word}
                </span>
              ))}
            </h1>
            <p className={s.tagline}>{STORE.tagline}</p>
            <ul className={s.facts}>
              <li><Store size={18} aria-hidden="true" />Entrega ou retirada</li>
              <li><MessageCircle size={18} aria-hidden="true" />Pedido pelo WhatsApp</li>
            </ul>
            <a href="#cardapio" className={s.heroCta}>
              <span>Ver o cardápio</span>
              <span className={s.heroCtaArrow} aria-hidden="true"><ArrowDown size={20} /></span>
            </a>
          </div>
          <div className={c.logo} data-parallax>
            <Image src={STORE.logo} alt={`Logo ${STORE.name}`} fill sizes="(min-width: 860px) 400px, 72vw" priority />
          </div>
        </div>
        <div className={s.marquee} aria-hidden="true">
          <div className={s.marqueeTrack}>
            {[0, 1, 2].map((copy) => (
              <span key={copy}>
                {marquee.map((word) => <span key={word} className={s.marqueeItem}>{word}</span>)}
              </span>
            ))}
          </div>
        </div>
      </header>
      <div className={s.awning} aria-hidden="true" />
    </>
  );
}

export function Footer50() {
  return (
    <footer className={`${s.footer} ${c.footer}`}>
      <div className={s.wrap}>
        <p className={s.footerName}>{STORE.name}</p>
        <p>Pedidos pelo cardápio, confirmados no WhatsApp {STORE.whatsappLabel}.</p>
        <p className={s.footerNote}>
          Demonstração criada pela <Link href="/criacao-de-sites">NexuSync</Link>.
        </p>
      </div>
    </footer>
  );
}
