"use client";

import { useMemo, useState } from "react";
import { PERIODS, brl, summarize, type PeriodDays, type ResultOrder } from "./model";
import g from "./gestao.module.css";

const pct = (value: number | null) =>
  value === null ? "sem base anterior" : `${value >= 0 ? "+" : ""}${Math.round(value * 100)}% vs. período anterior`;

/** Resultados do negócio a partir dos pedidos que o painel já carregou. Nada é estimado: só soma o que foi registrado. */
export function ResultadosView({ orders, source, now, onOpenInsights }: { orders: readonly ResultOrder[]; source: string; now?: number; onOpenInsights?: () => void }) {
  const [days, setDays] = useState<PeriodDays>(30);
  const summary = useMemo(() => summarize(orders, days, now), [orders, days, now]);
  const maxBucket = Math.max(1, ...summary.buckets.map((bucket) => bucket.revenue));
  const maxHour = Math.max(1, ...summary.byHour);
  const maxItem = Math.max(1, ...summary.topItems.map((item) => item.qty));

  return (
    <section className={g.module} aria-labelledby="gestao-resultados">
      <div className={g.moduleHead}>
        <div>
          <h2 id="gestao-resultados" className={g.title}>Seus resultados</h2>
          <p className={g.sub}>{source}</p>
        </div>
        {onOpenInsights && <button type="button" className={g.primary} onClick={onOpenInsights}>Ver Insights</button>}
        <div className={g.segmented} role="group" aria-label="Período">
          {PERIODS.map((period) => (
            <button key={period.days} type="button" aria-pressed={days === period.days} onClick={() => setDays(period.days)}>{period.label}</button>
          ))}
        </div>
      </div>

      <dl className={g.kpis}>
        <div><dt>Faturamento</dt><dd>{brl(summary.revenue)}</dd><span data-trend={summary.revenueChange === null ? undefined : summary.revenueChange >= 0 ? "up" : "down"}>{pct(summary.revenueChange)}</span></div>
        <div><dt>Pedidos</dt><dd>{summary.received}</dd><span data-trend={summary.receivedChange === null ? undefined : summary.receivedChange >= 0 ? "up" : "down"}>{pct(summary.receivedChange)}</span></div>
        <div><dt>Ticket médio</dt><dd>{brl(summary.avgTicket)}</dd><span>por pedido não cancelado</span></div>
        <div><dt>Concluídos</dt><dd>{summary.concluded}</dd><span>{summary.open} em aberto · {summary.cancelled} cancelados</span></div>
      </dl>

      {summary.received === 0 ? (
        <p className={g.empty}>Nenhum pedido neste período. Os resultados aparecem conforme os pedidos chegam.</p>
      ) : (
        <div className={g.charts}>
          <figure className={g.chart}>
            <figcaption>Faturamento {days === 90 ? "por semana" : "por dia"}</figcaption>
            <ol className={g.bars} data-dense={summary.buckets.length > 14 || undefined}>
              {summary.buckets.map((bucket) => (
                <li key={bucket.label} title={`${bucket.label}: ${brl(bucket.revenue)} · ${bucket.count} pedidos`}>
                  <i style={{ height: `${Math.max(2, (bucket.revenue / maxBucket) * 100)}%` }} data-zero={bucket.revenue === 0 || undefined} />
                  <span>{bucket.label}</span>
                </li>
              ))}
            </ol>
          </figure>

          <figure className={g.chart}>
            <figcaption>Mais pedidos</figcaption>
            <ol className={g.rank}>
              {summary.topItems.map((item) => (
                <li key={item.key}>
                  <span className={g.rankName}>{item.name}</span>
                  <span className={g.rankBar}><i style={{ width: `${(item.qty / maxItem) * 100}%` }} /></span>
                  <span className={g.rankValue}>{item.qty} · {brl(item.total)}</span>
                </li>
              ))}
            </ol>
          </figure>

          <figure className={g.chart}>
            <figcaption>
              Horário dos pedidos{summary.peakHour !== null && <> · pico às <b>{String(summary.peakHour).padStart(2, "0")}h</b></>}
            </figcaption>
            <ol className={g.hours}>
              {summary.byHour.map((value, hour) => (
                <li key={hour} title={`${String(hour).padStart(2, "0")}h: ${value} pedidos`}>
                  <i style={{ opacity: value ? 0.25 + (value / maxHour) * 0.75 : 0.08 }} />
                  {hour % 6 === 0 && <span>{String(hour).padStart(2, "0")}h</span>}
                </li>
              ))}
            </ol>
          </figure>
        </div>
      )}
    </section>
  );
}
