"use client";

import { useEffect, useRef, useState } from "react";
import { KitchenSoundEngine } from "@/lib/audio/kitchen-sound";
import g from "./gestao.module.css";

/** Pedido como a cozinha precisa ver: o que fazer, para quem e há quanto tempo. */
export type KitchenOrder = {
  id: string;
  code: string;
  createdAt: number;
  status: string;
  /** "Entrega", "Retirada", "Mesa 4"… */
  mode: string;
  customer: string;
  items: { qty: number; name: string; details: readonly string[] }[];
  note?: string;
  /** Texto do botão que leva à próxima etapa; sem ele, o pedido não avança daqui. */
  nextLabel?: string;
};

export type KitchenColumn = { id: string; label: string; statuses: readonly string[] };

const minutesSince = (from: number, now: number) => Math.max(0, Math.floor((now - from) / 60_000));

/**
 * Tela de cozinha (KDS): colunas por etapa, cronômetro por pedido, um toque para avançar,
 * aviso sonoro quando chega pedido, tela cheia e tela sempre ligada. Os dados vêm do painel que a usa.
 */
export function CozinhaView({ orders, columns, onAdvance, targetMinutes = 20, busyId, notice, demo }: {
  orders: readonly KitchenOrder[];
  columns: readonly KitchenColumn[];
  onAdvance: (order: KitchenOrder) => void;
  /** Acima disso o cronômetro fica em alerta. Metade disso, em atenção. */
  targetMinutes?: number;
  busyId?: string;
  notice?: string;
  demo?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const sound = useRef<KitchenSoundEngine | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const [now, setNow] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [awake, setAwake] = useState(false);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const lock = useRef<WakeLockSentinel | null>(null);

  // Relógio da cozinha: atualiza os cronômetros a cada 15 s.
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 15_000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, []);

  // Pedido novo: toca o aviso e destaca o cartão por alguns segundos. Na primeira carga, nada toca.
  useEffect(() => {
    const ids = new Set(orders.map((order) => order.id));
    if (seen.current) {
      const arrived = [...ids].filter((id) => !seen.current!.has(id));
      if (arrived.length) {
        sound.current?.playArrival();
        const highlight = window.setTimeout(() => setFresh(new Set(arrived)), 0);
        const clear = window.setTimeout(() => setFresh(new Set()), 8000);
        seen.current = ids;
        return () => { window.clearTimeout(highlight); window.clearTimeout(clear); };
      }
    }
    seen.current = ids;
  }, [orders]);

  // Tela sempre ligada (Wake Lock), quando o navegador permite. Solta ao sair da aba ou desligar.
  useEffect(() => {
    if (!awake || !("wakeLock" in navigator)) return;
    let cancelled = false;
    const request = async () => {
      try {
        const sentinel = await navigator.wakeLock.request("screen");
        if (cancelled) { void sentinel.release(); return; }
        lock.current = sentinel;
      } catch { setAwake(false); }
    };
    const onVisible = () => { if (document.visibilityState === "visible") void request(); };
    void request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock.current?.release();
      lock.current = null;
    };
  }, [awake]);

  function toggleSound() {
    sound.current ??= new KitchenSoundEngine();
    sound.current.enabled = !soundOn;
    setSoundOn(!soundOn);
    if (!soundOn) sound.current.playArrival();
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen?.();
  }

  function advance(order: KitchenOrder) {
    sound.current?.playClick();
    onAdvance(order);
  }

  const canWake = typeof navigator !== "undefined" && "wakeLock" in navigator;

  return (
    <section ref={root} className={g.kitchen} aria-labelledby="gestao-cozinha">
      <div className={g.moduleHead}>
        <div>
          <h2 id="gestao-cozinha" className={g.title}>Cozinha</h2>
          <p className={g.sub}>
            Fila por ordem de chegada. Toque no botão do pedido para levar à próxima etapa.
            {demo && " Demonstração: os pedidos ficam só nesta tela."}
          </p>
        </div>
        <div className={g.kitchenTools}>
          <button type="button" className={g.ghost} aria-pressed={soundOn} onClick={toggleSound}>{soundOn ? "Som ligado" : "Ligar som"}</button>
          {canWake && <button type="button" className={g.ghost} aria-pressed={awake} onClick={() => setAwake((v) => !v)}>{awake ? "Tela sempre ligada" : "Manter tela ligada"}</button>}
          <button type="button" className={g.ghost} onClick={toggleFullscreen}>Tela cheia</button>
        </div>
      </div>
      <p className={g.notice} role="status">{notice}</p>

      <div className={g.lanes} style={{ "--lanes": columns.length } as React.CSSProperties}>
        {columns.map((column) => {
          const list = orders
            .filter((order) => column.statuses.includes(order.status))
            .sort((a, b) => a.createdAt - b.createdAt);
          return (
            <section key={column.id} className={g.lane} aria-label={`${column.label}: ${list.length}`}>
              <h3 className={g.laneTitle}>{column.label} <span>{list.length}</span></h3>
              {list.length === 0 && <p className={g.laneEmpty}>Nada aqui.</p>}
              <ol className={g.tickets}>
                {list.map((order) => {
                  const minutes = now ? minutesSince(order.createdAt, now) : 0;
                  const age = minutes >= targetMinutes ? "late" : minutes >= targetMinutes / 2 ? "warn" : "ok";
                  return (
                    <li key={order.id} className={g.ticket} data-age={age} data-fresh={fresh.has(order.id) || undefined}>
                      <div className={g.ticketHead}>
                        <b>{order.code}</b>
                        <span className={g.timer} aria-label={`${minutes} minutos desde o pedido`}>{now ? `${minutes} min` : "…"}</span>
                      </div>
                      <p className={g.ticketMeta}>{order.mode} · {order.customer}</p>
                      <ul className={g.ticketItems}>
                        {order.items.map((item, i) => (
                          <li key={i}>
                            <span className={g.qty}>{item.qty}×</span>
                            <span>{item.name}{item.details.length > 0 && <small>{item.details.join(" · ")}</small>}</span>
                          </li>
                        ))}
                      </ul>
                      {order.note && <p className={g.ticketNote}>Obs.: {order.note}</p>}
                      {order.nextLabel && (
                        <button type="button" className={g.primary} disabled={busyId === order.id} onClick={() => advance(order)}>
                          {busyId === order.id ? "Salvando…" : order.nextLabel}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </section>
  );
}
