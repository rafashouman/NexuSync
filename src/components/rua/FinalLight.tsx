"use client";

import { useEffect, useRef } from "react";
import { LIGHT_EVENT } from "./events";
import s from "./rua.module.css";

const light = (on: boolean) => window.dispatchEvent(new CustomEvent(LIGHT_EVENT, { detail: on ? 1 : 0 }));

/**
 * Convite final: a fachada apagada na rua acende quando o visitante chega aos botões (mouse ou teclado).
 * Em telas de toque, acende sozinha depois de um instante com a seção à vista. Ao sair, apaga para repetir na volta.
 */
export function FinalLight({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={root} className={s.ctas} onPointerEnter={() => light(true)} onFocusCapture={() => light(true)}>
      {children}
    </div>
  );
}
