"use client";

import { useEffect, useRef } from "react";
import { money, orderMessage, PRODUCTS, STORE } from "@/components/vitrine/data";
import { Photo } from "@/components/vitrine/Photo";
import { directMessages } from "./content";
import v from "./vitrine18.module.css";

/**
 * Primeiro visual: o direct cheio de perguntas repetidas. Conforme a pessoa rola, as mensagens se apagam,
 * a vitrine acende peça por peça e um toque em "Pedir" abre a mensagem pronta no WhatsApp.
 * O progresso da rolagem vira a variável --p (0 a 1); todo o resto é CSS. Com redução de movimento, --p fica em 1.
 */
export function DirectToVitrine() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (calm.matches) {
        track.style.setProperty("--p", "1");
        return;
      }
      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight * 0.8);
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.15 - rect.top) / travel));
      track.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    track.dataset.ready = "true";
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    calm.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      calm.removeEventListener("change", update);
    };
  }, []);

  const first = PRODUCTS[0];

  return (
    <div ref={trackRef} className={v.track} style={{ "--p": 1 } as React.CSSProperties}>
      <div className={v.stickyPhone}>
        <figure className={v.phone} aria-label="Celular mostrando o direct cheio de perguntas que se apagam enquanto a vitrine da loja acende">
          <div className={v.screen}>
            <div className={v.dm} aria-hidden="true">
              <p className={v.dmHead}>Direct · 5 conversas novas</p>
              <ul>
                {directMessages.map((text, i) => (
                  <li key={text} style={{ "--i": i } as React.CSSProperties}>
                    <span className={v.avatar} />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={v.mini} aria-hidden="true">
              <p className={v.miniBrand}>{STORE.name}</p>
              <ul>
                {PRODUCTS.map((p, i) => (
                  <li key={p.id} style={{ "--i": i } as React.CSSProperties}>
                    <span className={v.miniPhoto}><Photo id={p.photo} alt="" sizes="80px" ratio="1:1" className={v.miniImg} /></span>
                    <b>{money(p.price).replace(",00", "")}</b>
                  </li>
                ))}
              </ul>
              <span className={v.tap} />
              <div className={v.wa}>
                <small>WhatsApp · {STORE.name}</small>
                <p>{orderMessage(first, first.colors[0])}</p>
              </div>
            </div>
          </div>
        </figure>
        <p className={v.scrollHint} aria-hidden="true">Role para a vitrine acender</p>
      </div>
    </div>
  );
}
