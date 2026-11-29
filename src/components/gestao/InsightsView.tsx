"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { KitchenSoundEngine } from "@/lib/audio/kitchen-sound";
import { channels, hours, monthToDate, monthly, pairs, stalled, weekdays } from "./insights";
import { brl, GESTAO_TIME_ZONE, type ResultOrder, type StockAdapter, type StockLevel } from "./model";
import i from "./insights.module.css";

const WINDOWS = [30, 90] as const;
type Window = (typeof WINDOWS)[number];

const pct = (value: number | null) => (value === null ? "sem base no mês anterior" : `${value >= 0 ? "+" : ""}${Math.round(value * 100)}% vs. mesmo período do mês anterior`);
const trend = (value: number | null) => (value === null ? undefined : value >= 0 ? "up" : "down");
const hh = (hour: number) => `${String(hour).padStart(2, "0")}h`;
const dateOf = (time: number) => new Date(time).toLocaleDateString("pt-BR", { timeZone: GESTAO_TIME_ZONE, day: "2-digit", month: "2-digit" });

/**
 * NexuSync Insights (ex-PulseMetrics): tela cheia com leituras do negócio. Os dados vêm de quem usa:
 * pedidos reais no painel da loja ou pedidos fictícios na demonstração.
 */
export function InsightsView({ orders, products, storeName, source, stockAdapter, now: fixedNow, onClose, demo }: {
  orders: readonly ResultOrder[];
  /** Produtos ativos, para achar os parados. */
  products: readonly { key: string; name: string }[];
  storeName: string;
  source: string;
  stockAdapter?: StockAdapter;
  now?: number;
  onClose?: () => void;
  demo?: boolean;
}) {
  const [days, setDays] = useState<Window>(90);
  const [stock, setStock] = useState<StockLevel[] | undefined>();
  const [focus, setFocus] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const sound = useRef<KitchenSoundEngine | null>(null);
  const [clock, setClock] = useState<number | null>(fixedNow ?? null);
  const now = fixedNow ?? clock;

  useEffect(() => {
    if (fixedNow !== undefined) return;
    const timer = window.setTimeout(() => setClock(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, [fixedNow]);

  useEffect(() => {
    if (!stockAdapter) return;
    let alive = true;
    stockAdapter.load().then((snapshot) => { if (alive && snapshot) setStock(snapshot.levels); }).catch(() => undefined);
    return () => { alive = false; };
  }, [stockAdapter]);

  useEffect(() => {
    if (!onClose) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const data = useMemo(() => {
    if (now === null) return null;
    return {
      months: monthly(orders, now),
      mtd: monthToDate(orders, now),
      week: weekdays(orders, now, days),
      hour: hours(orders, now, days),
      channel: channels(orders, now, days),
      still: stalled(orders, products, now, 30, stock),
      together: pairs(orders, now, days),
    };
  }, [orders, products, now, days, stock]);

  function pick(next: Window) {
    sound.current?.playClick();
    setDays(next);
  }

  function toggleSound() {
    sound.current ??= new KitchenSoundEngine();
    sound.current.enabled = !soundOn;
    setSoundOn(!soundOn);
    if (!soundOn) sound.current.playAddCart();
  }

  if (!data) return <div className={i.shell}><p className={i.loading}>Calculando os insights…</p></div>;

  const maxMonth = Math.max(1, ...data.months.map((m) => m.revenue));
  const maxWeek = Math.max(1, ...data.week.rows.map((w) => w.avgRevenue));
  const maxHour = Math.max(1, ...data.hour.byHour);
  const shown = focus === null ? data.months[data.months.length - 1] : data.months[focus];
  const totalOrders = data.months.reduce((sum, m) => sum + m.count, 0);

  return (
    <div className={i.shell} role={onClose ? "dialog" : undefined} aria-modal={onClose ? true : undefined} aria-labelledby="insights-title">
      <div className={i.glow} aria-hidden="true" />
      <header className={i.head}>
        <div>
          <p className={i.kicker}><span className={i.live} aria-hidden="true" />{storeName} · Insights{demo && " · demonstração"}</p>
          <h2 id="insights-title" className={i.title}>O que os seus pedidos <em>estão dizendo.</em></h2>
          <p className={i.source}>{source}</p>
        </div>
        <div className={i.tools}>
          <div className={i.seg} role="group" aria-label="Período das leituras" data-tour="period">
            {WINDOWS.map((w) => <button key={w} type="button" aria-pressed={days === w} onClick={() => pick(w)}>{w} dias</button>)}
          </div>
          <button type="button" className={i.ghost} aria-pressed={soundOn} onClick={toggleSound}>{soundOn ? "Som ligado" : "Som"}</button>
          {onClose && <button type="button" className={i.ghost} onClick={onClose}>Fechar</button>}
        </div>
      </header>

      {totalOrders === 0 ? (
        <p className={i.empty}>Ainda não há pedidos suficientes. Os insights aparecem conforme os pedidos chegam.</p>
      ) : (
        <>
          <dl className={i.kpis}>
            <div><dt>Mês até hoje (dia {data.mtd.day})</dt><dd>{brl(data.mtd.revenue)}</dd><span data-trend={trend(data.mtd.revenueChange)}>{pct(data.mtd.revenueChange)}</span></div>
            <div><dt>Ticket médio do mês</dt><dd>{brl(data.mtd.avgTicket)}</dd><span>{data.mtd.count} pedidos</span></div>
            <div><dt>Dia mais forte</dt><dd>{data.week.best?.label ?? "—"}</dd><span>{data.week.best ? `${brl(data.week.best.avgRevenue)} por semana, em média` : "sem pedidos no período"}</span></div>
            <div><dt>Horário de pico</dt><dd>{data.hour.peak === null ? "—" : hh(data.hour.peak)}</dd><span>nos últimos {days} dias</span></div>
          </dl>

          <section className={i.card} aria-labelledby="ins-mes" data-tour="chart">
            <div className={i.cardHead}>
              <h3 id="ins-mes">Mês a mês</h3>
              <p className={i.readout} aria-live="polite">
                <b>{shown.label}{shown.partial && " (até hoje)"}</b> · {brl(shown.revenue)} · {shown.count} pedidos · ticket {brl(shown.avgTicket)}
              </p>
            </div>
            <ol className={i.months}>
              {data.months.map((month, index) => (
                <li key={month.key}>
                  <button type="button" aria-pressed={focus === index} onMouseEnter={() => setFocus(index)} onFocus={() => setFocus(index)} onClick={() => { setFocus(index); sound.current?.playClick(); }}
                    aria-label={`${month.label}: ${brl(month.revenue)}, ${month.count} pedidos`}>
                    <i style={{ height: `${Math.max(3, (month.revenue / maxMonth) * 100)}%`, animationDelay: `${index * 70}ms` }} data-partial={month.partial || undefined} />
                  </button>
                  <span>{month.label}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className={i.grid}>
            <section className={i.card} aria-labelledby="ins-semana">
              <h3 id="ins-semana">Dia da semana</h3>
              <p className={i.note}>Faturamento médio por semana, últimos {days} dias.</p>
              <ol className={i.week}>
                {data.week.rows.map((row) => (
                  <li key={row.id} data-best={data.week.best?.id === row.id || undefined}>
                    <span>{row.label}</span>
                    <span className={i.track}><i style={{ width: `${(row.avgRevenue / maxWeek) * 100}%` }} /></span>
                    <b>{brl(row.avgRevenue)}</b>
                  </li>
                ))}
              </ol>
            </section>

            <section className={i.card} aria-labelledby="ins-hora">
              <h3 id="ins-hora">Horário dos pedidos</h3>
              <p className={i.note}>{data.hour.peak === null ? "Sem pedidos no período." : `Mais pedidos às ${hh(data.hour.peak)}. Bom horário para reforçar a equipe ou divulgar.`}</p>
              <ol className={i.hours}>
                {data.hour.byHour.map((value, hour) => (
                  <li key={hour} title={`${hh(hour)}: ${value} pedidos`}>
                    <i style={{ height: `${Math.max(4, (value / maxHour) * 100)}%` }} data-peak={hour === data.hour.peak || undefined} />
                    {hour % 6 === 0 && <span>{hh(hour)}</span>}
                  </li>
                ))}
              </ol>
            </section>

            <section className={i.card} aria-labelledby="ins-canal">
              <h3 id="ins-canal">Entrega ou retirada</h3>
              <p className={i.note}>Participação e ticket médio por canal.</p>
              <ul className={i.channels}>
                {data.channel.map((row) => (
                  <li key={row.channel}>
                    <span className={i.chName}>{row.channel}</span>
                    <span className={i.track}><i style={{ width: `${row.share * 100}%` }} /></span>
                    <span className={i.chValue}>{Math.round(row.share * 100)}% · ticket {brl(row.avgTicket)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className={i.card} aria-labelledby="ins-juntos">
              <h3 id="ins-juntos">Vendem juntos</h3>
              <p className={i.note}>Boa pista para combo, kit ou sugestão no carrinho.</p>
              {data.together.length === 0 ? <p className={i.muted}>Ainda não há combinações repetidas.</p> : (
                <ol className={i.pairs}>
                  {data.together.map((pair) => <li key={`${pair.a}-${pair.b}`}><span>{pair.a}</span><em>+</em><span>{pair.b}</span><b>{pair.count}×</b></li>)}
                </ol>
              )}
            </section>
          </div>

          <section className={i.card} aria-labelledby="ins-parados" data-tour="stalled">
            <div className={i.cardHead}>
              <h3 id="ins-parados">Produtos parados</h3>
              <p className={i.note}>Sem nenhuma venda nos últimos 30 dias{stock ? ", com o saldo em estoque" : ""}. Vale revisar preço, foto ou destaque.</p>
            </div>
            {data.still.length === 0 ? <p className={i.muted}>Todos os produtos venderam no período.</p> : (
              <ul className={i.still}>
                {data.still.slice(0, 12).map((item) => (
                  <li key={item.key}>
                    <b>{item.name}</b>
                    <span>{item.lastSale ? `última venda em ${dateOf(item.lastSale)}` : "nunca vendeu no histórico"}{item.stock !== null && ` · ${item.stock} em estoque`}</span>
                  </li>
                ))}
              </ul>
            )}
            {data.still.length > 12 && <p className={i.muted}>E mais {data.still.length - 12} produtos.</p>}
          </section>
        </>
      )}
    </div>
  );
}

/** Insights em tela cheia por cima do painel da loja. Esc ou "Fechar" volta. */
export function InsightsOverlay(props: Parameters<typeof InsightsView>[0] & { onClose: () => void }) {
  useEffect(() => {
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = previous; };
  }, []);
  return <div className={i.overlay}><InsightsView {...props} /></div>;
}
