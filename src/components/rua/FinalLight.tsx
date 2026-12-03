"use client";

import { useEffect, useRef, useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { EMPRESA_KEY, LIGHT_EVENT, SIGN_EVENT } from "./events";
import { tocarAcende } from "./som";
import s from "./rua.module.css";

const light = (on: boolean) => window.dispatchEvent(new CustomEvent(LIGHT_EVENT, { detail: on ? 1 : 0 }));

/**
 * Convite final: o visitante escreve o nome do negócio e ele aparece no letreiro da fachada, que acende.
 * Também acende quando ele chega aos botões (mouse ou teclado) ou, em telas de toque, depois de um instante.
 * O nome fica só na aba (sessionStorage) e chega preenchido, e editável, ao formulário de contato.
 */
export function FinalLight({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [nome, setNome] = useState("");
  const contado = useRef(false);

  useEffect(() => {
    const section = root.current?.closest("section");
    if (!section || !("IntersectionObserver" in window)) return;
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(() => light(true), 1600);
      else light(false);
    }, { threshold: 0.55 });
    io.observe(section);
    return () => { window.clearTimeout(timer); io.disconnect(); };
  }, []);

  const escrever = (valor: string) => {
    setNome(valor);
    window.dispatchEvent(new CustomEvent(SIGN_EVENT, { detail: valor }));
    light(true);
    try {
      if (valor.trim()) sessionStorage.setItem(EMPRESA_KEY, valor.trim());
      else sessionStorage.removeItem(EMPRESA_KEY);
    } catch { /* sem armazenamento: o formulário só não vem preenchido */ }
    if (valor.trim().length >= 3 && !contado.current) {
      contado.current = true;
      tocarAcende(4);
      trackAnalyticsEvent({ eventName: "rua_nome_digitado" });
    }
  };

  return (
    <div ref={root} onFocusCapture={() => light(true)}>
      <div className={s.letreiro}>
        <label htmlFor="rua-nome">Como se chama seu negócio?</label>
        <input id="rua-nome" type="text" maxLength={24} autoComplete="organization" placeholder="Escreva e veja no letreiro"
          value={nome} onChange={(event) => escrever(event.target.value)} />
        <p aria-live="polite">{nome.trim() ? "No letreiro. O nome segue com você até o diagnóstico." : "Opcional. Ele aparece na fachada da rua."}</p>
      </div>
      <div className={s.ctas} onPointerEnter={() => light(true)}>{children}</div>
    </div>
  );
}
