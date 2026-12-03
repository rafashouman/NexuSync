"use client";

import { useEffect, useRef } from "react";
import type { RoteiroId } from "@/components/rua/world/roteiros";
import s from "../servico.module.css";

/**
 * A Rua Acesa atrás do topo (e dos passos, se houver) de uma página interna. Vai primeiro dentro de um elemento com
 * [data-stage-root]; os [data-stage-step] dentro dele conduzem a câmera. three.js só carrega com a página ociosa e é
 * descartado ao sair; sem WebGL a página mostra o texto normalmente.
 */
export function RuaStage({ id }: { id: RoteiroId }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = canvas.current?.closest<HTMLElement>("[data-stage-root]");
    if (!root) return;
    const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-stage-step]"));
    const onStep = (i: number) => {
      root.dataset.step = String(i);
      steps.forEach((el, k) => { el.dataset.state = k < i ? "done" : k === i ? "on" : "off"; });
    };
    let dispose: (() => void) | null = null;
    let cancelled = false;
    const noGl = () => root.classList.add(s.noGl);
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) { noGl(); return; }
    const start = () => {
      if (cancelled) return;
      import("@/components/rua/world/palco").then(({ createPalco }) => {
        if (cancelled || !canvas.current) return;
        dispose = createPalco({ root, canvas: canvas.current, steps, onStep }, id);
        if (!dispose) noGl();
        else root.classList.add(s.glOn);
      }).catch(noGl);
    };
    let idle = 0;
    let timer = 0;
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(start, { timeout: 1500 });
      else timer = window.setTimeout(start, 300);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      cancelled = true;
      dispose?.();
      root.classList.remove(s.noGl, s.glOn);
    };
  }, [id]);

  return (
    <div className={s.stage} aria-hidden="true">
      <canvas ref={canvas} className={s.canvas} tabIndex={-1} />
      <div className={s.veil} />
    </div>
  );
}
