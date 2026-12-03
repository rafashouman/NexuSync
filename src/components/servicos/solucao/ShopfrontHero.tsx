"use client";

import { useEffect, useRef } from "react";
import type { ShopfrontKind } from "@/components/rua/world/shopfront";
import st from "./story.module.css";

/**
 * Fundo do topo da página de solução: a fachada 3D do segmento na Rua Acesa, que acende ao abrir.
 * three.js carrega depois da página (ocioso) e é descartado ao sair. Com o 3D no ar, a seção ganha
 * data-gl="on" e o celular de reserva some; sem WebGL, o celular continua no lugar.
 */
export function ShopfrontHero({ kind }: { kind: ShopfrontKind }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const root = el?.parentElement;
    const section = el?.closest("section");
    if (!el || !root || !section) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
    let dispose: (() => void) | null = null;
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      import("@/components/rua/world/shopfront").then(({ createShopfront }) => {
        if (cancelled) return;
        dispose = createShopfront({ canvas: el, root, kind });
        if (dispose) section.dataset.gl = "on";
      }).catch(() => undefined);
    };
    let idle = 0;
    let timer = 0;
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: 1200 });
      else timer = window.setTimeout(start, 250);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      cancelled = true;
      dispose?.();
      delete section.dataset.gl;
    };
  }, [kind]);

  return (
    <div className={st.shopfront} aria-hidden="true">
      <canvas ref={canvas} className={st.shopfrontCanvas} tabIndex={-1} />
      <div className={st.shopfrontVeil} />
    </div>
  );
}
