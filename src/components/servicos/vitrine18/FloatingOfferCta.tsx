"use client";

import { useEffect, useState } from "react";
import { ArrowIcon } from "@/components/rua/icons";
import r from "@/components/rua/rua.module.css";
import v from "./vitrine18.module.css";

/** Botão flutuante que leva à oferta: aparece depois da segunda dobra e some enquanto a oferta ou o fim da página estão na tela. */
export function FloatingOfferCta({ targetId, hideIds }: { targetId: string; hideIds: string[] }) {
  const [past, setPast] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 1.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const visible = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
      setHidden(visible.size > 0);
    }, { threshold: 0.1 });
    hideIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [hideIds]);

  const show = past && !hidden;

  return (
    <div className={v.floating} data-show={show ? "true" : "false"} aria-hidden={!show}>
      <a className={`${r.btn} ${r.btnAmber}`} href={`#${targetId}`} tabIndex={show ? 0 : -1}>
        <span>Quero minha vitrine</span>
        <em aria-hidden="true"><ArrowIcon /></em>
      </a>
    </div>
  );
}
