"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ruaGame, ruaShop, ruaShops, RUA_LIT_AT_START } from "@/data/ruaShops";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { PICK_EVENT, SHOP_EVENT, type ShopDetail } from "./events";
import { ArrowIcon } from "./icons";
import { ligarSom, tocarAcende } from "./som";
import { ICONES, type Icone } from "./world/icones";
import s from "./rua.module.css";

const ICONE: Record<string, Icone> = { emporio: "cesta", salao: "tesoura", lancheria: "hamburguer", ferragem: "martelo", moda: "camiseta", cafe: "cafe", voce: "loja" };

/**
 * "Acenda a Rua": cada fachada é um botão de verdade (teclado, toque e leitor de tela) ligado à loja 3D.
 * Acender as seis desbloqueia a sétima, a do visitante. Opcional: nada na página depende disto.
 */
export function AcendaRua() {
  const [active, setActive] = useState("");
  const [lit, setLit] = useState<string[]>([...RUA_LIT_AT_START]);
  const [som, setSom] = useState(false);
  const litRef = useRef(lit);
  const done = ruaGame.every((shop) => lit.includes(shop.id));

  const pick = useCallback((id: string) => {
    const before = litRef.current;
    const full = ruaGame.every((shop) => before.includes(shop.id));
    if (id === "voce" && !full) return;
    const next = before.includes(id) ? before : [...before, id];
    if (next !== before) {
      litRef.current = next;
      setLit(next);
      tocarAcende(next.length - 1);
      if (id !== "voce") trackAnalyticsEvent({ eventName: "rua_fachada_aberta", loja: id });
      if (!full && ruaGame.every((shop) => next.includes(shop.id))) trackAnalyticsEvent({ eventName: "rua_acesa_completa" });
    }
    setActive(id);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent<ShopDetail>(SHOP_EVENT, { detail: { active, lit } }));
  }, [active, lit]);

  // a cena pode carregar depois; clique na fachada 3D acende a mesma loja
  useEffect(() => {
    const onPick = (e: Event) => pick(String((e as CustomEvent<string>).detail));
    window.addEventListener(PICK_EVENT, onPick);
    return () => window.removeEventListener(PICK_EVENT, onPick);
  }, [pick]);

  const shop = ruaShop(active);
  const count = ruaGame.filter((item) => lit.includes(item.id)).length;

  return (
    <div className={s.acenda}>
      <div className={s.acendaBar}>
        <p className={s.acendaCount} role="status">
          <b>{count} de {ruaGame.length}</b> fachadas acesas
          <span className={s.acendaDots} aria-hidden="true">{ruaGame.map((item) => <i key={item.id} data-on={lit.includes(item.id)} />)}</span>
        </p>
        <button type="button" className={s.acendaSom} aria-pressed={som} onClick={() => {
          const on = ligarSom(!som);
          setSom(on);
          if (on) { tocarAcende(0); trackAnalyticsEvent({ eventName: "rua_som_ligado" }); }
        }}>{som ? "Som ligado" : "Ligar o som"}</button>
      </div>

      <ul className={s.acendaLojas} aria-label="Lojas da rua">
        {ruaShops.map((item) => {
          const locked = item.id === "voce" && !done;
          return (
            <li key={item.id}>
              <button type="button" className={s.acendaLoja} data-lit={lit.includes(item.id)} data-you={item.id === "voce" || undefined}
                aria-pressed={active === item.id} disabled={locked} onClick={() => pick(item.id)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONES[ICONE[item.id]].map((d) => <path key={d} d={d} />)}
                </svg>
                <span>{item.loja}</span>
                <span className={s.srOnly}>{locked ? ", acenda as seis para liberar" : lit.includes(item.id) ? ", acesa" : ", apagada"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={s.acendaFicha} aria-live="polite" data-open={Boolean(shop)}>
        {shop ? (
          <div key={shop.id} className={s.ficha}>
            {shop.id === "voce" ? (
              <>
                <p className={s.fichaDono}>A rua inteira está acesa</p>
                <p className={s.fichaFrase}>Só faltava <span className={s.hi}>a sua.</span></p>
              </>
            ) : (
              <>
                <p className={s.fichaDono}><b>{shop.dono}</b> {shop.id === "cafe" ? shop.dor : <>“{shop.dor}”</>}</p>
                <p className={s.fichaFrase}><small>{shop.solucao}</small>{shop.frase}</p>
              </>
            )}
            <Link className={`${s.btn} ${s.btnAmber} ${s.btnSm}`} href={shop.href}>
              <span>{shop.id === "voce" ? shop.cta : "Ver como funciona"}</span>
              <em aria-hidden="true"><ArrowIcon /></em>
            </Link>
          </div>
        ) : (
          <p className={s.fichaVazia}>O Café da Praça já acendeu a dele. Escolha uma fachada e acenda a próxima.</p>
        )}
        {done && active !== "voce" && <p className={s.fichaVazia} data-done="">Seis de seis. <button type="button" onClick={() => pick("voce")}>Acender a minha →</button></p>}
      </div>
    </div>
  );
}
