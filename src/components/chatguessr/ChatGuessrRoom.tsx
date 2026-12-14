"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useRoom, sfx } from "./store";
import { HOTSPOTS, UI, WALLS, hotspotById } from "./data";
import { FONT, typewriter } from "./fonts";
import ChatGuessrLogo from "./Logo";
import Panel from "./Panels";
import s from "./chatguessr.module.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function ChatGuessrRoom() {
  const [fontsReady, setFontsReady] = useState(false);
  const [ready, setReady] = useState(false);
  const wall = useRoom((st) => st.wall);
  const focus = useRoom((st) => st.focus);
  const hover = useRoom((st) => st.hover);
  const lang = useRoom((st) => st.lang);
  const muted = useRoom((st) => st.muted);
  const channel = useRoom((st) => st.channel);
  const game = useRoom((st) => st.game);
  const t = UI[lang];
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);

  // As texturas desenham texto com a fonte Traveling Typewriter / Special Elite: espera carregar.
  useEffect(() => {
    let alive = true;
    document.fonts
      .load(`20px ${FONT.type}`)
      .catch(() => {})
      .finally(() => alive && setFontsReady(true));
    try {
      const saved = JSON.parse(localStorage.getItem("chatguessr-notes") ?? "[]");
      if (Array.isArray(saved)) useRoom.setState({ notes: saved.slice(-6) });
    } catch {}
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (ready) useRoom.setState({ hintAt: performance.now() });
  }, [ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select")) return;
      if (useRoom.getState().focus) return;
      if (e.key === "ArrowLeft") {
        useRoom.getState().step(-1);
        sfx.turn();
      } else if (e.key === "ArrowRight") {
        useRoom.getState().step(1);
        sfx.turn();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const step = (dir: 1 | -1) => {
    useRoom.getState().step(dir);
    sfx.turn();
  };

  const wallIndex = WALLS.indexOf(wall);
  const hovered = hover ? hotspotById(hover) : null;
  const clues = [Boolean(channel), Boolean(game), true].filter(Boolean).length;

  return (
    <main id="conteudo" className={`${s.root} ${typewriter.className}`} data-focus={Boolean(focus)}>
      <div
        className={s.stage}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, start: useRoom.getState().drag, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || useRoom.getState().focus) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 6) d.moved = true;
          if (d.moved) useRoom.getState().setDrag(Math.max(-0.5, Math.min(0.5, d.start + (dx / window.innerWidth) * 1.4)));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        {fontsReady && <Scene onReady={() => setReady(true)} />}
      </div>

      {/* Filme Noir: granulação monocromática, vinheta escura e leve oscilação */}
      <div className={s.grain} aria-hidden />
      <div className={s.vignette} aria-hidden />

      <div className={s.loading} data-done={ready} aria-hidden={ready}>
        <div className={s.tapeTopLeft} aria-hidden />
        <div className={s.tapeBottomRight} aria-hidden />
        <div className={s.loadingInner}>
          <ChatGuessrLogo variant="dark" className={s.loadingLogo} />
          <p className={s.loadingTag}>{t.loading}</p>
        </div>
      </div>

      <header className={s.top}>
        <div className={s.brand}>
          <div className={s.logoPlate}>
            <ChatGuessrLogo variant="dark" />
          </div>
          <h1 className={s.title}>
            {t.titlePrefix}
            <span className={s.titleAccent}>{t.titleAccent}</span>
          </h1>
          <p className={s.sub}>{t.sub}</p>
        </div>
        <div className={s.tools}>
          <p className={s.clues} aria-label={`Ficha: ${clues} de 3`}>
            <span data-on={Boolean(channel)}>Canal</span>
            <span data-on={Boolean(game)}>Jogo</span>
            <span data-on>Nível</span>
          </p>
          <div className={s.toolRow}>
            <button type="button" className={s.tool} aria-pressed={!muted} onClick={() => useRoom.getState().toggleMuted()}>
              {t.sound}: {muted ? "off" : "on"}
            </button>
            <button
              type="button"
              className={s.loginBtn}
              onClick={() => {
                sfx.pick();
                useRoom.getState().open("radio");
              }}
            >
              Login
            </button>
          </div>
        </div>
      </header>

      <p className={s.hover} data-show={Boolean(hovered) && !focus} aria-hidden>
        {hovered && (
          <>
            <strong>{hovered.label}</strong> · {hovered.verb}
          </>
        )}
      </p>

      <nav className={s.nav} aria-label={t.objects} data-hide={Boolean(focus)}>
        <div className={s.walls}>
          <button type="button" className={s.arrow} aria-label={t.prev} onClick={() => step(-1)}>
            ←
          </button>
          <div className={s.wallName} aria-live="polite">
            <span>{t[wall]}</span>
            <span className={s.dots} aria-hidden>
              {WALLS.map((w, i) => (
                <i key={w} data-on={i === wallIndex} />
              ))}
            </span>
          </div>
          <button type="button" className={s.arrow} aria-label={t.next} onClick={() => step(1)}>
            →
          </button>
        </div>
        <ul className={s.spots}>
          {HOTSPOTS.filter((h) => h.wall === wall).map((h) => (
            <li key={h.id}>
              <button
                type="button"
                className={s.spot}
                onMouseEnter={() => useRoom.getState().setHover(h.id)}
                onMouseLeave={() => useRoom.getState().setHover(null)}
                onFocus={() => useRoom.getState().setHover(h.id)}
                onBlur={() => useRoom.getState().setHover(null)}
                onClick={() => {
                  sfx.pick();
                  useRoom.getState().open(h.id);
                }}
              >
                {h.verb}
              </button>
            </li>
          ))}
        </ul>
        <p className={s.hint}>{t.hint}</p>
      </nav>

      <Panel backLabel={t.back} />
    </main>
  );
}
